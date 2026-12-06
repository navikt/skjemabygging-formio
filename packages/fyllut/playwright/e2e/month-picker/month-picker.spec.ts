import { expect, test } from '../../fixtures/test';
import { openMonthPicker } from '../../helpers/date-picker';
import {
  downloadApplication,
  expectSummaryGroup,
  nextStep,
  saveAndContinue,
  showAllSteps,
  visitForm,
} from '../../helpers/form';

test.describe('MonthPicker', () => {
  test.describe('Display', () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-08-01'));
      await visitForm(page, '/fyllut/monthpicker/visning?sub=paper');
    });

    test('renders an enabled, editable textbox with description and expandable additional description', async ({
      page,
    }) => {
      const monthInput = page.getByRole('textbox', { name: 'Månedsvelger (mm.åååå)', exact: true });
      await expect(monthInput).toBeVisible();
      await expect(monthInput).toBeEnabled();
      await expect(monthInput).toBeEditable();

      await expect(
        page.getByRole('textbox', { name: 'MonthPicker med beskrivelse', exact: true }),
      ).toHaveAccessibleDescription('Beskrivelse');
      await expect(page.getByText('Beskrivelse', { exact: true })).toBeVisible();

      const extendedDescription = page.getByText('Utvidet beskrivelse', { exact: true });
      await expect(extendedDescription).toBeHidden();
      await page.getByRole('button', { name: 'mer', exact: true }).click();
      await expect(extendedDescription).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-08-01'));
      await visitForm(page, '/fyllut/monthpicker/validering?sub=paper');
    });

    test('validates required month and moves focus from the error link', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'MonthPicker påkrevd', exact: true });
      const error = 'Du må fylle ut: MonthPicker påkrevd';

      await nextStep(page);
      await expect(page.getByText('For å gå videre må du rette opp følgende:', { exact: true })).toBeVisible();
      await expect(page.getByText(error, { exact: true })).toHaveCount(2);

      await page.getByRole('link', { name: error, exact: true }).click();
      await expect(required).toBeFocused();
      await required.fill('02.2024');
      await nextStep(page);
      await expect(page.getByText(error, { exact: true })).toHaveCount(0);
    });

    test('validates input format, exact min/max year, and relative earliest/latest year', async ({ page }) => {
      const required = page.getByRole('textbox', { name: 'MonthPicker påkrevd', exact: true });
      const minYear = page.getByRole('textbox', { name: 'MonthPicker 2020 og senere', exact: true });
      const maxYear = page.getByRole('textbox', { name: 'MonthPicker 2030 og tidligere', exact: true });
      const earliestRelative = page.getByRole('textbox', {
        name: 'MonthPicker senere enn 5 år tilbake i tid',
        exact: true,
      });
      const latestRelative = page.getByRole('textbox', { name: 'MonthPicker tidligere enn om 4 år', exact: true });

      await required.fill('24-02');
      await minYear.fill('01.2019');
      await maxYear.fill('01.2031');
      await earliestRelative.fill('12.2019');
      await latestRelative.fill('01.2030');
      await nextStep(page);

      await expect(page.getByText('MonthPicker påkrevd er ikke en gyldig dato.', { exact: true })).toHaveCount(2);
      await expect(page.getByText('MonthPicker 2020 og senere kan ikke være før 2020', { exact: true })).toHaveCount(2);
      await expect(
        page.getByText('MonthPicker 2030 og tidligere kan ikke være senere enn 2030', { exact: true }),
      ).toHaveCount(2);
      await expect(
        page.getByText('MonthPicker senere enn 5 år tilbake i tid kan ikke være før 2020', { exact: true }),
      ).toHaveCount(2);
      await expect(
        page.getByText('MonthPicker tidligere enn om 4 år kan ikke være senere enn 2029', { exact: true }),
      ).toHaveCount(2);

      await required.fill('2024-02');
      await minYear.fill('01.2020');
      await maxYear.fill('01.2030');
      await earliestRelative.fill('01.2020');
      await latestRelative.fill('12.2029');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
    });
  });

  test.describe('Form', () => {
    test('submits formatted Norwegian month names through summary and PDF download', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-08-01'));
      await visitForm(page, '/fyllut/monthpicker?sub=paper');

      await page
        .getByRole('checkbox', { name: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', exact: true })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Månedsvelger (mm.åååå)', exact: true }).fill('03.2023');
      await page.getByRole('textbox', { name: 'MonthPicker med beskrivelse', exact: true }).fill('05.2024');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Validering', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'MonthPicker påkrevd', exact: true }).fill('07.2022');
      await page.getByRole('textbox', { name: 'MonthPicker 2020 og senere', exact: true }).fill('08.2021');
      await page.getByRole('textbox', { name: 'MonthPicker 2030 og tidligere', exact: true }).fill('09.2029');
      await page
        .getByRole('textbox', { name: 'MonthPicker senere enn 5 år tilbake i tid', exact: true })
        .fill('10.2021');
      await page.getByRole('textbox', { name: 'MonthPicker tidligere enn om 4 år', exact: true }).fill('11.2027');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [
        { label: 'Månedsvelger (mm.åååå)', value: 'Mars 2023' },
        { label: 'MonthPicker med beskrivelse', value: 'Mai 2024' },
      ]);
      await expectSummaryGroup(page, 'Validering', [
        { label: 'MonthPicker påkrevd', value: 'Juli 2022' },
        { label: 'MonthPicker 2020 og senere', value: 'August 2021' },
        { label: 'MonthPicker 2030 og tidligere', value: 'September 2029' },
        { label: 'MonthPicker senere enn 5 år tilbake i tid', value: 'Oktober 2021' },
        { label: 'MonthPicker tidligere enn om 4 år', value: 'November 2027' },
      ]);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath } = await downloadApplication(page);
      expect(formPath).toBe('monthpicker');
    });
  });

  test.describe('Calendar dialog and digital drafts', () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date('2024-08-01'));
    });

    test('opens the month picker dialog with a year select on the allowed range', async ({ page }) => {
      await visitForm(page, '/fyllut/monthpickerdraft/veiledning?sub=paper');

      await openMonthPicker(page, 'Relative monthPicker (with today as base) (valgfritt)');
      const yearSelect = page.getByRole('combobox', { name: 'År', exact: true });
      await expect(yearSelect).toBeVisible();
      await expect(yearSelect).toHaveValue('2024');
      await page.keyboard.press('Escape');

      await openMonthPicker(page, 'MonthPicker with range in the past (valgfritt)');
      await expect(yearSelect).toHaveValue('2003');
    });

    test('saves YYYY-MM submission values in digital mode and hydrates saved drafts including invalid strings', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/monthpickerdraft/veiledning?sub=digital');

      const required = page.getByRole('textbox', { name: 'Required monthPicker', exact: true });
      const relative = page.getByRole('textbox', { name: 'Relative monthPicker (valgfritt)', exact: true });
      await expect(page.getByRole('textbox')).toHaveCount(5);

      await required.fill('01.2022');
      await required.blur();
      await expect(required).toHaveValue('januar 2022');

      await relative.fill('01.2020');
      await relative.blur();
      await expect(relative).toHaveValue('januar 2020');

      const draftUpdate = page.waitForRequest(
        (request) => request.method() === 'PUT' && request.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      const request = await draftUpdate;
      expect(request.postDataJSON().submission.data).toMatchObject({
        requiredMonthPicker: '2022-01',
        relativeMonthPicker: '2020-01',
      });

      await visitForm(
        page,
        '/fyllut/monthpickerdraft/veiledning?sub=digital&innsendingsId=7c2d9a41-3e5b-4f8a-9b12-5d6e7f8a9b10',
      );
      await expect(required).toHaveValue('februar 2022');
      await expect(page.getByRole('textbox', { name: 'Min/max monthPicker (valgfritt)', exact: true })).toHaveValue(
        'not-a-date',
      );
      await expect(relative).toHaveValue('januar 2022');
    });
  });

  test.describe('Translations', () => {
    test.beforeEach(async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-08-01'));
      await visitForm(page, '/fyllut/monthpicker/visning?sub=paper&lang=en');
    });

    test('translates label, description, month names in input and summary, and validation messages', async ({
      page,
    }) => {
      await expect(
        page.getByRole('textbox', { name: 'MonthPicker med beskrivelse (en)', exact: true }),
      ).toHaveAccessibleDescription('Beskrivelse (en)');
      await expect(page.getByText('Beskrivelse (en)', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'mer (en)', exact: true }).click();
      await expect(page.getByText('Utvidet beskrivelse (en)', { exact: true })).toBeVisible();

      const first = page.getByRole('textbox', { name: 'Månedsvelger (mm.åååå) (en)', exact: true });
      const second = page.getByRole('textbox', { name: 'MonthPicker med beskrivelse (en)', exact: true });
      await first.fill('02.2023');
      await first.blur();
      await expect(first).toHaveValue('February 2023');
      await second.fill('03.2023');
      await second.blur();
      await expect(second).toHaveValue('March 2023');

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Summary', exact: true }).click();
      await expectSummaryGroup(page, 'Visning (en)', [
        { label: 'Månedsvelger (mm.åååå) (en)', value: 'February 2023' },
        { label: 'MonthPicker med beskrivelse (en)', value: 'March 2023' },
      ]);

      await page.getByRole('link', { name: 'Validering (en)', exact: true }).click();
      const required = page.getByRole('textbox', { name: 'MonthPicker påkrevd (en)', exact: true });
      await required.fill('04.2022');
      await nextStep(page);
      await expect(page.getByText('MonthPicker påkrevd (en) is required', { exact: true })).toHaveCount(0);

      await page.getByRole('link', { name: 'Validering (en)', exact: true }).click();
      await required.fill('invalid-date');
      await page.getByRole('textbox', { name: 'MonthPicker 2020 og senere (en)', exact: true }).fill('01.2019');
      await page.getByRole('textbox', { name: 'MonthPicker 2030 og tidligere (en)', exact: true }).fill('01.2031');
      await page
        .getByRole('textbox', { name: 'MonthPicker senere enn 5 år tilbake i tid (en)', exact: true })
        .fill('01.2019');
      await page.getByRole('textbox', { name: 'MonthPicker tidligere enn om 4 år (en)', exact: true }).fill('01.2031');
      await nextStep(page);

      await expect(page.getByText('MonthPicker påkrevd (en) is not a valid date', { exact: true })).toHaveCount(2);
      await expect(
        page.getByText('MonthPicker 2020 og senere (en) cannot be earlier than 2020', { exact: true }),
      ).toHaveCount(2);
      await expect(
        page.getByText('MonthPicker 2030 og tidligere (en) cannot be later than 2030', { exact: true }),
      ).toHaveCount(2);
      await expect(
        page.getByText('MonthPicker senere enn 5 år tilbake i tid (en) cannot be earlier than 2020', { exact: true }),
      ).toHaveCount(2);
      await expect(
        page.getByText('MonthPicker tidligere enn om 4 år (en) cannot be later than 2029', { exact: true }),
      ).toHaveCount(2);
    });
  });
});
