import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('CurrencySelect', () => {
  test.describe('Display', () => {
    test('renders interactable currency combobox, allows selection, and shows description', async ({ page }) => {
      await visitForm(page, '/fyllut/currencyselect/visning?sub=paper');

      const combobox = page.getByRole('combobox', { name: 'Velg valuta', exact: true });
      await expect(combobox).toBeVisible();
      await expect(combobox).toBeEnabled();

      await combobox.fill('Euro');
      await page.getByRole('option', { name: 'Euro (EUR)' }).click();
      await combobox.click();
      await expect(page.getByRole('option', { name: 'Euro (EUR)' })).toHaveAttribute('aria-selected', 'true');
      await combobox.press('Escape');

      const described = page.getByRole('combobox', { name: 'Velg valuta med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test('requires only the required currency select and clears error after selection', async ({ page }) => {
      await visitForm(page, '/fyllut/currencyselect/validering?sub=paper');
      const requiredError = 'Du må fylle ut: Valuta påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Valuta ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      const required = page.getByRole('combobox', { name: 'Valuta påkrevd', exact: true });
      await expect(required).toBeFocused();
      await required.fill('Euro');
      await page.getByRole('option', { name: 'Euro (EUR)' }).click();
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, shows currencies in the summary, and downloads submitted values', async ({ page }) => {
      await visitForm(page, '/fyllut/currencyselect?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('combobox', { name: 'Velg valuta', exact: true }).fill('Euro');
      await page.getByRole('option', { name: 'Euro (EUR)' }).click();
      await page.getByRole('combobox', { name: 'Velg valuta med beskrivelse', exact: true }).fill('Norsk');
      await page.getByRole('option', { name: /NOK/ }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('combobox', { name: 'Valuta påkrevd', exact: true }).fill('Euro');
      await page.getByRole('option', { name: 'Euro (EUR)' }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Velg valuta', value: 'Euro (EUR)' },
        { label: 'Velg valuta med beskrivelse', value: 'NOK' },
      ]);
      await expectSummaryGroup(page, 'Validering', [{ label: 'Valuta påkrevd', value: 'Euro (EUR)' }]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('currencyselect');
      expect(data).toMatchObject({
        velgvaluta: { label: 'Euro (EUR)', value: 'EUR' },
        velgvalutamedbeskrivelse: { label: 'Norsk krone (NOK)', value: 'NOK' },
        valutapakrevd: { label: 'Euro (EUR)', value: 'EUR' },
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label and description', async ({ page }) => {
      await visitForm(page, '/fyllut/currencyselect/visning?sub=paper&lang=en');
      await expect(page.getByRole('combobox', { name: 'Velg valuta (en)', exact: true })).toBeVisible();
      await expect(
        page.getByRole('combobox', { name: 'Velg valuta med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
    });
  });
});
