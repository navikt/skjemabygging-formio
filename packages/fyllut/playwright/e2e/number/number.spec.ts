import { expect, test } from '@test';
import {
  downloadApplication,
  editSummaryGroup,
  expectSummaryGroup,
  nextStep,
  saveAndContinue,
  visitForm,
} from '../../helpers/form';

test.describe('Number', () => {
  test.describe('Display', () => {
    test('shows descriptions, extended descriptions, and inputmode attributes', async ({ page }) => {
      await visitForm(page, '/fyllut/number/visning?sub=paper');

      await expect(page.getByRole('textbox', { name: 'Tall', exact: true })).toHaveAttribute('inputmode', 'numeric');
      await expect(page.getByRole('textbox', { name: 'Desimaltall', exact: true })).toHaveAttribute(
        'inputmode',
        'decimal',
      );
      await expect(page.getByRole('textbox', { name: 'Tall uten inputType (valgfritt)', exact: true })).toHaveAttribute(
        'inputmode',
        'decimal',
      );

      await expect(
        page.getByRole('textbox', { name: 'Tall med beskrivelse', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse');
      const extendedDescription = page.getByText('Dette er utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });
  });

  test.describe('Data', () => {
    test('calculates and formats read-only integer and decimal values', async ({ page }) => {
      await visitForm(page, '/fyllut/number/data?sub=paper');

      const calculatedSum = page.getByRole('textbox', { name: 'Kalkulert sum', exact: true });
      const calculatedQuotient = page.getByRole('textbox', { name: 'Kalkulert kvotient', exact: true });
      await expect(calculatedSum).toHaveAttribute('readonly');
      await expect(calculatedQuotient).toHaveAttribute('readonly');

      await page.getByRole('textbox', { name: 'Tall A', exact: true }).fill('10000');
      await page.getByRole('textbox', { name: 'Tall B', exact: true }).fill('2500');
      await expect(calculatedSum).toHaveValue('12\u00a0500');

      await page.getByRole('textbox', { name: 'Desimal A (valgfritt)', exact: true }).fill('1');
      await page.getByRole('textbox', { name: 'Desimal B (valgfritt)', exact: true }).fill('4');
      await expect(calculatedQuotient).toHaveValue('0,25');
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/number/validering?sub=paper');
    });

    test('requires only the required number and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Tall påkrevd', exact: true });
      await expect(page.getByRole('textbox', { name: 'Tall ikke påkrevd (valgfritt)', exact: true })).toBeVisible();

      const error = 'Du må fylle ut: Tall påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Tall ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('-15');
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    });

    test('validates integer, decimal, minimum, and maximum rules', async ({ page }) => {
      const integerField = page.getByRole('textbox', { name: 'Tall ikke påkrevd (valgfritt)', exact: true });
      const minMaxField = page.getByRole('textbox', { name: 'Tall min og max (valgfritt)', exact: true });
      const decimalField = page.getByRole('textbox', { name: 'Desimaltall validering (valgfritt)', exact: true });

      const integerError = 'Oppgi et tall uten desimaler.';
      const minError = 'Tall min og max kan ikke være mindre enn 0.';
      const maxError = 'Tall min og max kan ikke være større enn 100.';
      const decimalError = 'Oppgi et tall med maksimalt to desimaler.';

      await integerField.fill('12,5');
      await minMaxField.fill('-1');
      await decimalField.fill('abc');
      await nextStep(page);

      await expect(page.getByText(integerError, { exact: true })).toHaveCount(2);
      await expect(page.getByText(minError, { exact: true })).toHaveCount(2);
      await expect(page.getByText(decimalError, { exact: true })).toHaveCount(2);

      await minMaxField.fill('101');
      await nextStep(page);
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(2);

      await integerField.fill('-42');
      await minMaxField.fill('50');
      await decimalField.fill('3,14');
      await expect(page.getByText(integerError, { exact: true })).toHaveCount(0);
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(0);
      await expect(page.getByText(decimalError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('displays 0 in the summary, normalizes dot decimals on edit, and downloads numeric values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/number?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tall', exact: true }).fill('0');
      await page.getByRole('textbox', { name: 'Tall med beskrivelse', exact: true }).fill('1000');
      await page.getByRole('textbox', { name: 'Desimaltall', exact: true }).fill('12.5');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Data', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tall A', exact: true }).fill('10');
      await page.getByRole('textbox', { name: 'Tall B', exact: true }).fill('20');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tall påkrevd', exact: true }).fill('42');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Tall', value: '0' },
        { label: 'Tall med beskrivelse', value: '1\u00a0000' },
        { label: 'Desimaltall', value: '12,5' },
      ]);
      await expectSummaryGroup(page, 'Data', [
        { label: 'Tall A', value: '10' },
        { label: 'Tall B', value: '20' },
        { label: 'Kalkulert sum', value: '30' },
      ]);
      await expectSummaryGroup(page, 'Validering', [{ label: 'Tall påkrevd', value: '42' }]);

      await editSummaryGroup(page, 'Visning');
      await expect(page.getByRole('textbox', { name: 'Desimaltall', exact: true })).toHaveValue('12,50');
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Data', exact: true })).toBeVisible();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Validering', exact: true })).toBeVisible();
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('number');
      expect(data).toMatchObject({
        tall: 0,
        tallMedBeskrivelse: 1000,
        desimaltall: 12.5,
        tallA: 10,
        tallB: 20,
        kalkulertSum: 30,
        tallPakrevd: 42,
      });
    });

    test('saves numeric values including dataGrid decimals to a digital draft', async ({ page }) => {
      await visitForm(page, '/fyllut/number/data?sub=digital&innsendingsId=d4f7b2e5-0a6c-4d1b-cf45-6e8a9b0c1d04');

      await page.getByRole('textbox', { name: 'Tall A', exact: true }).fill('3');
      await page.getByRole('textbox', { name: 'Tall B', exact: true }).fill('4');
      await page.getByRole('textbox', { name: 'Desimal A (valgfritt)', exact: true }).fill('1,5');
      await page.getByRole('textbox', { name: 'Desimal B (valgfritt)', exact: true }).fill('2');
      await page.getByRole('textbox', { name: 'Desimalgrid (valgfritt)', exact: true }).fill('7,25');

      const draftUpdate = page.waitForRequest(
        (request) => request.method() === 'PUT' && request.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      const request = await draftUpdate;
      expect(request.postDataJSON().submission.data).toMatchObject({
        tall: 0,
        tallMedBeskrivelse: 1000,
        desimaltall: 12.5,
        tallA: 3,
        tallB: 4,
        kalkulertSum: 7,
        desimalA: 1.5,
        desimalB: 2,
        kalkulertKvotient: 0.75,
        datagrid: [{ tallGrid: 7.25 }],
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label, description, and extended description', async ({ page }) => {
      await visitForm(page, '/fyllut/number/visning?sub=paper&lang=en');

      await expect(
        page.getByRole('textbox', { name: 'Tall med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
