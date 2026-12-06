import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('Surname', () => {
  test.describe('Display', () => {
    test('sets autocomplete to family-name and shows description', async ({ page }) => {
      await visitForm(page, '/fyllut/surname/visning?sub=paper');

      const field = page.getByRole('textbox', { name: 'Etternavn', exact: true });
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
      await expect(field).toBeEditable();
      await expect(field).toHaveAttribute('autocomplete', 'family-name');

      const described = page.getByRole('textbox', { name: 'Etternavn med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/surname/validering?sub=paper');
    });

    test('requires only the required surname and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Etternavn påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: Etternavn påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Etternavn ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('Hansen');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });

    test('rejects invalid characters and moves focus from the error link', async ({ page }) => {
      const optional = page.getByRole('textbox', { name: 'Etternavn ikke påkrevd (valgfritt)', exact: true });
      const error = 'Etternavn ikke påkrevd inneholder ugyldige tegn';

      await optional.fill('{');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(optional).toBeFocused();
      await optional.fill('Hansen');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, shows values in the summary, and downloads submitted values', async ({ page }) => {
      await visitForm(page, '/fyllut/surname?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Etternavn', exact: true }).fill('Olsen');
      await page.getByRole('textbox', { name: 'Etternavn med beskrivelse', exact: true }).fill('Hansen');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Etternavn påkrevd', exact: true }).fill('Nilsen');
      await page.getByRole('textbox', { name: 'Etternavn ikke påkrevd (valgfritt)', exact: true }).fill('Dahl');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Etternavn', value: 'Olsen' },
        { label: 'Etternavn med beskrivelse', value: 'Hansen' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Etternavn påkrevd', value: 'Nilsen' },
        { label: 'Etternavn ikke påkrevd', value: 'Dahl' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('surname');
      expect(data).toMatchObject({
        etternavn: 'Olsen',
        etternavnmedbeskrivelse: 'Hansen',
        etternavnpakrevd: 'Nilsen',
        etternavnikkepakrevd: 'Dahl',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label and description', async ({ page }) => {
      await visitForm(page, '/fyllut/surname/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'Etternavn med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await expect(page.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
