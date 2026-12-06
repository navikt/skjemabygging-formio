import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, showAllSteps, visitForm } from '../../helpers/form';

test.describe('NationalIdentityNumber', () => {
  test.describe('Display', () => {
    test('renders interactable field without spellcheck and shows descriptions', async ({ page }) => {
      await visitForm(page, '/fyllut/nationalidentitynumber/visning?sub=paper');

      const field = page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true });
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
      await expect(field).toBeEditable();
      await expect(field).not.toHaveAttribute('spellcheck');

      const described = page.getByRole('textbox', { name: 'Fødselsnummer med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Beskrivelse');
      await expect(page.getByText('Beskrivelse', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test('validates required, invalid checksum, and allows test-IDs outside production', async ({ page }) => {
      await visitForm(page, '/fyllut/nationalidentitynumber/validering?sub=paper');
      const field = page.getByRole('textbox', { name: 'Fødselsnummer påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: Fødselsnummer påkrevd';
      const invalidError = 'Dette er ikke et gyldig fødselsnummer eller d-nummer (11 siffer)';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(field).toBeFocused();
      await field.fill('18907299827');
      await nextStep(page);
      await expect(page.getByText(invalidError, { exact: true })).toHaveCount(2);

      await field.fill('18907299828');
      await nextStep(page);
      await expect(page.getByText(invalidError, { exact: true })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    });

    test('rejects test-IDs in production', async ({ page }) => {
      await page.route('**/fyllut/api/config*', async (route) => {
        const response = await route.fetch();
        const config = await response.json();
        await route.fulfill({ response, json: { ...config, NAIS_CLUSTER_NAME: 'prod-gcp' } });
      });

      await visitForm(page, '/fyllut/nationalidentitynumber/validering?sub=paper');
      await page.getByRole('textbox', { name: 'Fødselsnummer påkrevd', exact: true }).fill('18907299828');
      await nextStep(page);
      await expect(
        page.getByText('Dette er ikke et gyldig fødselsnummer eller d-nummer (11 siffer)', { exact: true }),
      ).toHaveCount(2);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, formats numbers in the summary, and downloads submitted values', async ({ page }) => {
      await visitForm(page, '/fyllut/nationalidentitynumber?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer', exact: true }).fill('22859597622');
      await page.getByRole('textbox', { name: 'Fødselsnummer med beskrivelse', exact: true }).fill('11918174526');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Fødselsnummer påkrevd', exact: true }).fill('01854498645');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Fødselsnummer eller d-nummer', value: '228595 97622' },
        { label: 'Fødselsnummer med beskrivelse', value: '119181 74526' },
      ]);
      await expectSummaryGroup(page, 'Validering', [{ label: 'Fødselsnummer påkrevd', value: '018544 98645' }]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('nationalidentitynumber');
      expect(data).toMatchObject({
        'fodselsnummerellerd-nummer': '22859597622',
        fodselsnummermedbeskrivelse: '11918174526',
        fodselsnummerpakrevd: '01854498645',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label, descriptions, and validation messages', async ({ page }) => {
      await visitForm(page, '/fyllut/nationalidentitynumber/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'Fødselsnummer med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Beskrivelse (en)');
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Utvidet beskrivelse (en)', { exact: true })).toBeVisible();

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Validering (en)', exact: true }).click();
      await page.getByRole('textbox', { name: 'Fødselsnummer påkrevd (en)', exact: true }).fill('18907299827');
      await nextStep(page);
      await expect(
        page.getByText('This is not a valid Norwegian national identification number or d-number (11 digits)', {
          exact: true,
        }),
      ).toHaveCount(2);
    });
  });
});
