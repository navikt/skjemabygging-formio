import { expect, test } from '../../fixtures/test';
import { openDatePicker } from '../../helpers/date-picker';
import { editSummaryGroup, expectSummaryGroup, nextStep, showAllSteps, visitForm } from '../../helpers/form';

test.describe('DatePicker', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(new Date('2025-01-15'));
  });

  test.describe('Display', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/datepicker/visning?sub=paper');
    });

    test('shows the description and the additional description', async ({ page }) => {
      await expect(
        page.getByRole('textbox', { name: 'Dato med beskrivelse', exact: true }),
      ).toHaveAccessibleDescription('Velg ønsket dato');
      await expect(page.getByText('Velg ønsket dato', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Utvidet informasjon om dato', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'Mer informasjon', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });

    test('opens on the latest allowed month with month and year dropdowns and six weeks', async ({ page }) => {
      await openDatePicker(page, 'Dato mellom 01.01.2020 og 30.06.2024');
      const dialog = page.getByRole('dialog');
      const month = dialog.getByRole('combobox', { name: 'Måned', exact: true });
      const year = dialog.getByRole('combobox', { name: 'År', exact: true });
      await expect(month.getByRole('option', { selected: true })).toHaveText('juni');
      await expect(year.getByRole('option', { selected: true })).toHaveText('2024');
      const weeks = dialog
        .getByRole('grid')
        .getByRole('row')
        .filter({ has: page.getByRole('gridcell') });
      await expect(weeks).toHaveCount(6);
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/datepicker/validering?sub=paper');
    });

    test('requires only the required date and moves focus from the error link', async ({ page }) => {
      const date = page.getByRole('textbox', { name: 'Dato påkrevd', exact: true });
      const error = 'Du må fylle ut: Dato påkrevd';
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);
      await expect(page.getByText('Du må fylle ut: Dato ikke påkrevd', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(date).toBeFocused();
      await date.fill('15.01.2025');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });

    test('rejects dates outside the earliest and latest allowed date', async ({ page }) => {
      const earliest = page.getByRole('textbox', { name: 'Dato fra og med 10.01.2025' });
      const latest = page.getByRole('textbox', { name: 'Dato til og med 20.01.2025', exact: true });
      const earliestError = 'Datoen kan ikke være tidligere enn 10.01.2025';
      const latestError = 'Datoen kan ikke være senere enn 20.01.2025';

      await earliest.fill('05.01.2025');
      await latest.fill('25.01.2025');
      await nextStep(page);
      await expect(page.getByText(earliestError, { exact: true })).toHaveCount(2);
      await expect(page.getByText(latestError, { exact: true })).toHaveCount(2);

      await earliest.fill('10.01.2025');
      await latest.fill('20.01.2025');
      await nextStep(page);
      await expect(page.getByText(earliestError, { exact: true })).toHaveCount(0);
      await expect(page.getByText(latestError, { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Translation', () => {
    test('translates the label and the description', async ({ page }) => {
      await visitForm(page, '/fyllut/datepicker/visning?sub=paper&lang=en');
      await expect(page.getByRole('textbox', { name: 'Dato (dd.mm.åååå) (en)', exact: true })).toBeVisible();
      await expect(
        page.getByRole('textbox', { name: 'Dato med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Velg ønsket dato (en)');
      await expect(page.getByText('Velg ønsket dato (en)', { exact: true })).toBeVisible();
    });
  });

  test.describe('Cross-page date references', () => {
    test('uses the start date across pages and revalidates after it changes', async ({ page }) => {
      await visitForm(page, '/fyllut/datepickercrosspage/start?sub=paper');

      await page.getByRole('textbox', { name: 'Start date', exact: true }).fill('15.01.2025');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'End', exact: true })).toBeVisible();

      const endDate = page.getByRole('textbox', { name: /^End date/ });
      const inclusiveEndDate = page.getByRole('textbox', { name: /^Inclusive end date/ });
      await endDate.fill('14.01.2025');
      await inclusiveEndDate.fill('15.01.2025');
      await nextStep(page);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 16.01.2025', { exact: true })).toHaveCount(2);
      await expect(endDate).toHaveValue('14.01.2025');

      await endDate.fill('16.01.2025');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();

      await editSummaryGroup(page, 'Start');
      await page.getByRole('textbox', { name: 'Start date', exact: true }).fill('20.01.2025');
      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();

      const endDateErrorLink = page.getByRole('link', {
        name: 'Datoen kan ikke være tidligere enn 21.01.2025',
        exact: true,
      });
      await expect(endDateErrorLink).toBeVisible();
      await expect(
        page.getByRole('link', { name: 'Datoen kan ikke være tidligere enn 20.01.2025', exact: true }),
      ).toBeVisible();

      await endDateErrorLink.click();
      await expect(endDate).toBeFocused();
      await expect(endDate).toHaveValue('16.01.2025');
      await endDate.fill('21.01.2025');
      await inclusiveEndDate.fill('20.01.2025');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
    });
  });

  test.describe('Relative dates, linked fields, and datagrid', () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date('2020-07-14T12:00:00Z'));
      await visitForm(page, '/fyllut/datepickeradvanced/veiledning?sub=paper');
    });

    test('renders in summary, allows editing from summary, and revalidates when cleared', async ({ page }) => {
      const randomDate = page.getByRole('textbox', { name: 'Tilfeldig dato', exact: true });
      await randomDate.fill('20.11.2020');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Veiledning', [{ label: 'Tilfeldig dato', value: '20.11.2020' }]);

      await editSummaryGroup(page, 'Veiledning');
      await expect(randomDate).toHaveValue('20.11.2020');
      await randomDate.fill('21.11.2020');
      await nextStep(page);
      await expectSummaryGroup(page, 'Veiledning', [{ label: 'Tilfeldig dato', value: '21.11.2020' }]);

      await editSummaryGroup(page, 'Veiledning');
      await randomDate.clear();
      await nextStep(page);
      const requiredError = 'Du må fylle ut: Tilfeldig dato';
      await expect(page.getByText(requiredError, { exact: true })).toHaveCount(2);
      await page.getByRole('link', { name: requiredError, exact: true }).click();
      await expect(randomDate).toBeFocused();
    });

    test('validates against another date field with strict and inclusive equality', async ({ page }) => {
      const baseDate = page.getByRole('textbox', { name: 'Tilfeldig dato', exact: true });
      const strictAfter = page.getByRole('textbox', {
        name: 'Dato med validering mot annet datofelt (valgfritt)',
        exact: true,
      });
      const inclusiveAfter = page.getByRole('textbox', {
        name: 'Dato med validering mot annet datofelt (kan være lik) (valgfritt)',
        exact: true,
      });

      await baseDate.fill('10.08.2023');
      await strictAfter.fill('10.08.2023');
      await inclusiveAfter.fill('09.08.2023');
      await nextStep(page);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 11.08.2023', { exact: true })).toHaveCount(2);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 10.08.2023', { exact: true })).toHaveCount(2);

      await strictAfter.fill('11.08.2023');
      await inclusiveAfter.fill('10.08.2023');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
    });

    test('validates exact and relative earliest and latest date boundaries inclusively', async ({ page }) => {
      await page.getByRole('textbox', { name: 'Tilfeldig dato', exact: true }).fill('14.07.2020');
      const exactRange = page.getByRole('textbox', {
        name: 'Dato med validering av tidligst og senest (valgfritt)',
        exact: true,
      });
      const relativeRange = page.getByRole('textbox', {
        name: 'Dato med validering av antall dager tilbake eller framover (valgfritt)',
        exact: true,
      });

      await exactRange.fill('31.07.2023');
      await relativeRange.fill('03.07.2020');
      await nextStep(page);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 01.08.2023', { exact: true })).toHaveCount(2);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 04.07.2020', { exact: true })).toHaveCount(2);

      await exactRange.fill('01.09.2023');
      await relativeRange.fill('20.07.2020');
      await nextStep(page);
      await expect(page.getByText('Datoen kan ikke være senere enn 31.08.2023', { exact: true })).toHaveCount(2);
      await expect(page.getByText('Datoen kan ikke være senere enn 19.07.2020', { exact: true })).toHaveCount(2);

      await exactRange.fill('01.08.2023');
      await relativeRange.fill('04.07.2020');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();

      await editSummaryGroup(page, 'Veiledning');
      await exactRange.fill('31.08.2023');
      await relativeRange.fill('19.07.2020');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
    });

    test('opens the calendar on today, the latest past month, or the earliest future month based on the allowed range', async ({
      page,
    }) => {
      await openDatePicker(page, 'Dato med validering av antall dager tilbake eller framover (valgfritt)');
      const dialog = page.getByRole('dialog');
      await expect(dialog.getByRole('combobox', { name: 'Måned', exact: true })).toHaveValue('6');
      await expect(dialog.getByRole('combobox', { name: 'År', exact: true })).toHaveValue('2020');
      await page.keyboard.press('Escape');

      await openDatePicker(page, 'Dato med intervall tidligere enn dagens dato (valgfritt)');
      await expect(dialog.getByRole('combobox', { name: 'Måned', exact: true })).toHaveValue('3');
      await expect(dialog.getByRole('combobox', { name: 'År', exact: true })).toHaveValue('2012');
      await page.keyboard.press('Escape');

      await openDatePicker(page, 'Dato med intervall senere enn dagens dato (valgfritt)');
      await expect(dialog.getByRole('combobox', { name: 'Måned', exact: true })).toHaveValue('8');
      await expect(dialog.getByRole('combobox', { name: 'År', exact: true })).toHaveValue('2028');
    });

    test('validates linked from and to dates independently for each datagrid row', async ({ page }) => {
      await page.getByRole('textbox', { name: 'Tilfeldig dato', exact: true }).fill('14.07.2020');
      const gridFrom = page.getByRole('textbox', { name: 'Grid fra (valgfritt)', exact: true });
      const gridTo = page.getByRole('textbox', { name: 'Grid til (valgfritt)', exact: true });

      await gridFrom.first().fill('02.01.2024');
      await gridTo.first().fill('01.01.2024');
      await nextStep(page);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 03.01.2024', { exact: true })).toHaveCount(2);

      await page.getByRole('button', { name: 'Legg til', exact: true }).click();
      await gridFrom.nth(1).fill('06.01.2024');
      await gridTo.nth(1).fill('05.01.2024');
      await nextStep(page);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 03.01.2024', { exact: true })).toHaveCount(2);
      await expect(page.getByText('Datoen kan ikke være tidligere enn 07.01.2024', { exact: true })).toHaveCount(2);

      await gridTo.first().fill('03.01.2024');
      await gridTo.nth(1).fill('07.01.2024');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
    });
  });
});
