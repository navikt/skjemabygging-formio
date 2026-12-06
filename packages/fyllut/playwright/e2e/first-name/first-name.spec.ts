import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('FirstName', () => {
  test.describe('Display', () => {
    test('sets autocomplete to given-name and shows description', async ({ page }) => {
      await visitForm(page, '/fyllut/firstname/visning?sub=paper');

      const field = page.getByRole('textbox', { name: 'Fornavn', exact: true });
      await expect(field).toBeVisible();
      await expect(field).toBeEnabled();
      await expect(field).toBeEditable();
      await expect(field).toHaveAttribute('autocomplete', 'given-name');

      const described = page.getByRole('textbox', { name: 'Fornavn med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/firstname/validering?sub=paper');
    });

    test('requires only the required first name and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Fornavn påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: Fornavn påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Fornavn ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('Ola');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });

    test('rejects invalid characters and moves focus from the error link', async ({ page }) => {
      const optional = page.getByRole('textbox', { name: 'Fornavn ikke påkrevd (valgfritt)', exact: true });
      const error = 'Fornavn ikke påkrevd inneholder ugyldige tegn';

      await optional.fill('{');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(optional).toBeFocused();
      await optional.fill('Ola');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, shows values in the summary, and downloads submitted values', async ({ page }) => {
      await visitForm(page, '/fyllut/firstname?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Fornavn', exact: true }).fill('Ola');
      await page.getByRole('textbox', { name: 'Fornavn med beskrivelse', exact: true }).fill('Per');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Fornavn påkrevd', exact: true }).fill('Ole');
      await page.getByRole('textbox', { name: 'Fornavn ikke påkrevd (valgfritt)', exact: true }).fill('Kari');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Fornavn', value: 'Ola' },
        { label: 'Fornavn med beskrivelse', value: 'Per' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Fornavn påkrevd', value: 'Ole' },
        { label: 'Fornavn ikke påkrevd', value: 'Kari' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('firstname');
      expect(data).toMatchObject({
        fornavn: 'Ola',
        fornavnmedbeskrivelse: 'Per',
        fornavnpakrevd: 'Ole',
        fornavnikkepakrevd: 'Kari',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label and description', async ({ page }) => {
      await visitForm(page, '/fyllut/firstname/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'Fornavn med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await expect(page.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
