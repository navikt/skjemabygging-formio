import { expect, test } from '@test';
import {
  downloadApplication,
  expectSummaryGroup,
  nextStep,
  previousStep,
  summaryGroup,
  visitForm,
} from '../../helpers/form';

test.describe('Year', () => {
  test.describe('Display', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/year/visning?sub=paper');
    });

    test('renders an enabled, editable numeric textbox with description and expandable additional description', async ({
      page,
    }) => {
      const yearInput = page.getByRole('textbox', { name: 'Årstall', exact: true });
      await expect(yearInput).toBeVisible();
      await expect(yearInput).toBeEnabled();
      await expect(yearInput).toBeEditable();
      await expect(yearInput).toHaveAttribute('inputmode', 'numeric');

      await expect(
        page.getByRole('textbox', { name: 'Årstall med beskrivelse', exact: true }),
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
      await visitForm(page, '/fyllut/year/validering?sub=paper');
    });

    test('requires only the required year and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'Årstall påkrevd', exact: true });
      const requiredError = 'Du må fylle ut: Årstall påkrevd';

      await nextStep(page);
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await expect(page.getByRole('textbox', { name: 'Årstall ikke påkrevd (valgfritt)', exact: true })).toBeVisible();
      await expect(page.getByText('Du må fylle ut: Årstall ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('2023');
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(0);
    });

    test('validates 4-digit length, rejects decimals, and enforces minYear and maxYear with focus links', async ({
      page,
    }) => {
      const required = page.getByRole('textbox', { name: 'Årstall påkrevd', exact: true });
      const optional = page.getByRole('textbox', { name: 'Årstall ikke påkrevd (valgfritt)', exact: true });
      const minYear = page.getByRole('textbox', { name: 'Årstall tidligst 2000 (valgfritt)', exact: true });
      const maxYear = page.getByRole('textbox', { name: 'Årstall senest 2030 (valgfritt)', exact: true });

      const lengthError = 'Årstall påkrevd må ha 4 siffer';
      const optionalLengthError = 'Årstall ikke påkrevd må ha 4 siffer';
      const decimalError = 'Oppgi et tall uten desimaler.';
      const minError = 'Årstall tidligst 2000 kan ikke være før 2000';
      const maxError = 'Årstall senest 2030 kan ikke være senere enn 2030';

      await required.fill('123');
      await optional.fill('12345');
      await minYear.fill('1999');
      await maxYear.fill('2031');
      await nextStep(page);

      await expect(page.getByText(lengthError, { exact: true })).toHaveCount(2);
      await expect(page.getByText(optionalLengthError, { exact: true })).toHaveCount(2);
      await expect(page.getByText(minError, { exact: true })).toHaveCount(2);
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: lengthError, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('20,04');
      await expect(page.getByRole('link', { name: decimalError, exact: true })).toBeVisible();
      await required.fill('20.04');
      await expect(page.getByRole('link', { name: decimalError, exact: true })).toBeVisible();
      await required.fill('2023');
      await expect(page.getByRole('link', { name: decimalError, exact: true })).toHaveCount(0);

      await optional.fill('2024');
      await page.getByRole('link', { name: minError, exact: true }).click();
      await expect(minYear).toBeFocused();
      await minYear.fill('2010');
      await expect(page.getByText(minError, { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: maxError, exact: true }).click();
      await expect(maxYear).toBeFocused();
      await maxYear.fill('2020');
      await expect(page.getByText(maxError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Form', () => {
    test('strips spaces, displays formatted years in summary and on back navigation, and submits numbers', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/year?sub=paper');

      await page
        .getByRole('checkbox', { name: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', exact: true })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Årstall', exact: true }).fill('2 0 2 3');
      await page.getByRole('textbox', { name: 'Årstall med beskrivelse', exact: true }).fill('2024');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Årstall påkrevd', exact: true }).fill('2025');
      await page.getByRole('textbox', { name: 'Årstall ikke påkrevd (valgfritt)', exact: true }).fill('2026');
      await page.getByRole('textbox', { name: 'Årstall tidligst 2000 (valgfritt)', exact: true }).fill('2010');
      await page.getByRole('textbox', { name: 'Årstall senest 2030 (valgfritt)', exact: true }).fill('2020');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Årstall', value: '2023' },
        { label: 'Årstall med beskrivelse', value: '2024' },
      ]);
      await expect(summaryGroup(page, 'Visning').getByRole('definition')).toHaveText(['2023', '2024']);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'Årstall påkrevd', value: '2025' },
        { label: 'Årstall ikke påkrevd', value: '2026' },
        { label: 'Årstall tidligst 2000', value: '2010' },
        { label: 'Årstall senest 2030', value: '2020' },
      ]);

      await previousStep(page);
      await previousStep(page);
      await expect(page.getByRole('textbox', { name: 'Årstall', exact: true })).toHaveValue('2023');
      await nextStep(page);
      await nextStep(page);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('year');
      expect(data).toMatchObject({
        arstall: 2023,
        arstallMedBeskrivelse: 2024,
        arstallPakrevd: 2025,
        arstallIkkePakrevd: 2026,
        arstallTidligst2000: 2010,
        arstallSenest2030: 2020,
      });
    });
  });

  test.describe('Translation', () => {
    test('translates label, description, and additional description', async ({ page }) => {
      await visitForm(page, '/fyllut/year/visning?sub=paper&lang=en');
      await expect(
        page.getByRole('textbox', { name: 'Årstall med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Dette er en beskrivelse (en)');
      await expect(page.getByText('Dette er en beskrivelse (en)', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
