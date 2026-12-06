import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('Currency', () => {
  test.describe('Display', () => {
    test('defaults to decimal inputmode, supports numeric inputType, and shows descriptions', async ({ page }) => {
      await visitForm(page, '/fyllut/currency/visning?sub=paper');

      const amount = page.getByRole('textbox', { name: 'Beløp', exact: true });
      await expect(amount).toBeVisible();
      await expect(amount).toBeEnabled();
      await expect(amount).toBeEditable();
      await expect(amount).toHaveAttribute('inputmode', 'decimal');

      await expect(page.getByRole('textbox', { name: 'Heltall', exact: true })).toHaveAttribute('inputmode', 'numeric');

      const described = page.getByRole('textbox', { name: 'Beløp med beskrivelse', exact: true });
      await expect(described).toHaveAccessibleDescription('Dette er en beskrivelse');
      await expect(page.getByText('Dette er en beskrivelse', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });
  });

  test.describe('Data', () => {
    test('calculates a read-only sum from two currency fields', async ({ page }) => {
      await visitForm(page, '/fyllut/currency/data?sub=paper');

      const calculated = page.getByRole('textbox', { name: 'Kalkulert sum', exact: true });
      await expect(calculated).toHaveValue('');
      await expect(calculated).toHaveAttribute('readonly', '');

      await page.getByRole('textbox', { name: 'Beløp A', exact: true }).fill('100');
      await page.getByRole('textbox', { name: 'Beløp B', exact: true }).fill('50');
      await expect(calculated).toHaveValue('150,00');
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/currency/validering?sub=paper');
    });

    test('requires only the required currency field and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Beløp påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: Beløp påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByRole('textbox', { name: 'Beløp ikke påkrevd (valgfritt)', exact: true })).toBeVisible();
      await expect(page.getByText('Du må fylle ut: Beløp ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('100');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });

    test('rejects non-numeric decimal input and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Beløp påkrevd', exact: true });
      const error = 'Oppgi et tall med maksimalt to desimaler.';

      await required.fill('abc');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('100');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('fills out the form, shows formatted values in the summary, and downloads submitted values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/currency?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Beløp', exact: true }).fill('450');
      await page.getByRole('textbox', { name: 'Beløp med beskrivelse', exact: true }).fill('125,50');
      await page.getByRole('textbox', { name: 'Heltall', exact: true }).fill('10');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Data', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Beløp A', exact: true }).fill('100');
      await page.getByRole('textbox', { name: 'Beløp B', exact: true }).fill('50');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Beløp påkrevd', exact: true }).fill('200');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Beløp', value: '450' },
        { label: 'Beløp med beskrivelse', value: '125,50' },
        { label: 'Heltall', value: '10' },
      ]);
      await expectSummaryGroup(page, 'Data', [
        { label: 'Beløp A', value: '100' },
        { label: 'Beløp B', value: '50' },
        { label: 'Kalkulert sum', value: '150' },
      ]);
      await expectSummaryGroup(page, 'Validering', [{ label: 'Beløp påkrevd', value: '200' }]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('currency');
      expect(data).toMatchObject({
        belop: 450,
        belopmedbeskrivelse: 125.5,
        heltall: 10,
        belopA: 100,
        belopB: 50,
        kalkulertSum: 150,
        beloppakrevd: 200,
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label, description, and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/currency/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'Beløp med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
