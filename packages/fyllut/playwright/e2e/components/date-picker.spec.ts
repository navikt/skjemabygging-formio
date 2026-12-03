import { expect, test } from '../../fixtures/test';
import { openDatePicker } from '../../helpers/date-picker';
import { nextStep, visitForm } from '../../helpers/form';

test.describe('DatePicker', () => {
  test.beforeEach(async ({ readyPage: page }) => {
    await page.clock.setFixedTime(new Date('2025-01-15'));
  });

  test.describe('Display', () => {
    test.beforeEach(async ({ readyPage: page }) => {
      await visitForm(page, '/fyllut/datepicker/visning?sub=paper');
    });

    test('shows the description and the additional description', async ({ readyPage: page }) => {
      await expect(
        page.getByRole('textbox', { name: 'Dato med beskrivelse', exact: true }),
      ).toHaveAccessibleDescription('Velg ønsket dato');
      await expect(page.getByText('Velg ønsket dato', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Utvidet informasjon om dato', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'Mer informasjon', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });

    test('opens on the latest allowed month with month and year dropdowns and six weeks', async ({
      readyPage: page,
    }) => {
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
    test.beforeEach(async ({ readyPage: page }) => {
      await visitForm(page, '/fyllut/datepicker/validering?sub=paper');
    });

    test('requires only the required date and moves focus from the error link', async ({ readyPage: page }) => {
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

    test('rejects dates outside the earliest and latest allowed date', async ({ readyPage: page }) => {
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
    test('translates the label and the description', async ({ readyPage: page }) => {
      await visitForm(page, '/fyllut/datepicker/visning?sub=paper&lang=en');
      await expect(page.getByRole('textbox', { name: 'Dato (dd.mm.åååå) (en)', exact: true })).toBeVisible();
      await expect(
        page.getByRole('textbox', { name: 'Dato med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Velg ønsket dato (en)');
      await expect(page.getByText('Velg ønsket dato (en)', { exact: true })).toBeVisible();
    });
  });
});
