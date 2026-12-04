import { expect, test } from '../../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../../helpers/form';

test.describe('BankAccount', () => {
  test.describe('Display', () => {
    test('shows the description and the extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/componentsbankaccount/visning?sub=paper');
      await expect(
        page.getByRole('textbox', { name: 'Kontonummer med beskrivelse', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/componentsbankaccount/validering?sub=paper');
    });

    test('requires only the required account number and moves focus from the error link', async ({ page }) => {
      const account = page.getByRole('textbox', { name: 'Kontonummer påkrevd', exact: true });
      const error = 'Du må fylle ut: Kontonummer påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Kontonummer ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(account).toBeFocused();
      await account.fill('01234567892');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });

    test('rejects an invalid account number', async ({ page }) => {
      const account = page.getByRole('textbox', { name: 'Kontonummer ikke påkrevd (valgfritt)', exact: true });
      const error = 'Dette er ikke et gyldig kontonummer. Sjekk at du har tastet riktig.';
      await account.fill('12345678901');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(account).toBeFocused();
      await account.fill('01234567892');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form and shows the account numbers in the summary', async ({ page }) => {
      await visitForm(page, '/fyllut/componentsbankaccount?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Kontonummer', exact: true }).fill('01234567892');
      await page.getByRole('textbox', { name: 'Kontonummer med beskrivelse', exact: true }).fill('01234567892');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Kontonummer påkrevd', exact: true }).fill('01234567892');
      await page
        .getByRole('textbox', { name: 'Kontonummer ikke påkrevd (valgfritt)', exact: true })
        .fill('01234567892');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Kontonummer', value: '0123 45 67892' },
        { label: 'Kontonummer med beskrivelse', value: '0123 45 67892' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Kontonummer påkrevd', value: '0123 45 67892' },
        { label: 'Kontonummer ikke påkrevd', value: '0123 45 67892' },
      ]);
      await page.getByRole('button', { name: 'Instruksjoner for innsending' }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå' })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('componentsbankaccount');
      expect(data).toMatchObject({
        kontonummer: '01234567892',
        kontonummermedbeskrivelse: '01234567892',
        kontonummerpakrevd: '01234567892',
        kontonummerikkepakrevd: '01234567892',
      });
    });
  });

  test.describe('Translation', () => {
    test('translates the label and the description', async ({ page }) => {
      await visitForm(page, '/fyllut/componentsbankaccount/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'Kontonummer med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await expect(page.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
