import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('OrganizationNumber', () => {
  test.describe('Display', () => {
    test('shows description and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/organizationnumber/visning?sub=paper');

      const field = page.getByRole('textbox', { name: 'Organisasjonsnummer', exact: true });
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
      await expect(field).toBeEditable();

      const described = page.getByRole('textbox', { name: 'Organisasjonsnummer med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/organizationnumber/validering?sub=paper');
    });

    test('requires only the required organization number and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Organisasjonsnummer påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: Organisasjonsnummer påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Organisasjonsnummer ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('889640782');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });

    test('rejects an invalid organization number and moves focus from the error link', async ({ page }) => {
      const field = page.getByRole('textbox', { name: 'Organisasjonsnummer ugyldig format (valgfritt)', exact: true });
      const error = 'Dette er ikke et gyldig organisasjonsnummer. Sjekk at du har tastet riktig.';

      await field.fill('123456789');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(field).toBeFocused();
      await field.fill('889640782');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, formats numbers in the summary, and downloads submitted values', async ({ page }) => {
      await visitForm(page, '/fyllut/organizationnumber?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Organisasjonsnummer', exact: true }).fill('889640782');
      await page.getByRole('textbox', { name: 'Organisasjonsnummer med beskrivelse', exact: true }).fill('974652277');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Organisasjonsnummer påkrevd', exact: true }).fill('889640782');
      await page
        .getByRole('textbox', { name: 'Organisasjonsnummer ikke påkrevd (valgfritt)', exact: true })
        .fill('974652277');
      await page
        .getByRole('textbox', { name: 'Organisasjonsnummer ugyldig format (valgfritt)', exact: true })
        .fill('889640782');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Organisasjonsnummer', value: '889 640 782' },
        { label: 'Organisasjonsnummer med beskrivelse', value: '974 652 277' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Organisasjonsnummer påkrevd', value: '889 640 782' },
        { label: 'Organisasjonsnummer ikke påkrevd', value: '974 652 277' },
        { label: 'Organisasjonsnummer ugyldig format', value: '889 640 782' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('organizationnumber');
      expect(data).toMatchObject({
        organisasjonsnummer: '889640782',
        organisasjonsnummermedbeskrivelse: '974652277',
        organisasjonsnummerpakrevd: '889640782',
        organisasjonsnummerikkepakrevd: '974652277',
        organisasjonsnummerugyldigformat: '889640782',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label, description, and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/organizationnumber/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'Organisasjonsnummer med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
