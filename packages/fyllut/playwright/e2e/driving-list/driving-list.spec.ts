import { expect, test, type Page } from '@test';
import { nextStep, saveAndContinue, visitForm } from '../../helpers/form';
import { SAVED_NO_DATES_DRAFT_ID, SAVED_WITH_DATES_DRAFT_ID } from './mocks';

const ACTIVITIES_LABEL = 'Hvilken aktivitet søker du om støtte i forbindelse med?';
const DATE_PICKER_LABEL = 'Velg første dato i perioden du ønsker å levere kjøreliste for (dd.mm.åååå)';
const PARKING_LABEL = 'Skal du registrere parkering?';
const ACCORDION_HEADER = 'Legg til kjøreliste for én eller flere perioder';
const PARKING_EXPENSES_LABEL = /Parkeringsutgifter \(kr\)/;
const DAY_PICKER_LABEL_WITH_PARKING = 'Kryss av for de dagene du har brukt egen bil og har hatt parkeringsutgifter';
const EXPENSES_TOO_HIGH_HEADING = 'Utgiftene er høyere enn beløpet du kan få refundert';
const NO_VEDTAK_HEADING = 'Vi har ikke registert at du har vedtak om stønad til daglig reise med bruk av egen bil';
const NO_VEDTAK_BODY =
  'Du må søke om tilleggsstønad og motta vedtak før du kan sende inn liste over utgifter til daglig reise med bruk av egen bil. Ta kontakt med Nav på telefon 55 55 33 33 hvis du mener du allerede har vedtak.';
const ERROR_SUMMARY_HEADING = 'For å gå videre må du rette opp følgende:';
const PERIOD_BUTTON_PATTERN = /^\d{2}\. .+ \d{4} - \d{2}\. .+ \d{4}$/;

const waitForActivities = (page: Page) =>
  page.waitForResponse(
    (response) => response.url().includes('/fyllut/api/send-inn/activities') && response.request().method() === 'GET',
  );

const startFromIntroPage = async (page: Page, submissionMethod: 'digital' | 'paper') => {
  await page.getByRole('checkbox', { name: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.' }).check();
  if (submissionMethod === 'paper') {
    await nextStep(page);
  } else {
    await saveAndContinue(page);
  }
};

const fillDate = async (page: Page, date: string) => {
  const input = page.getByRole('textbox', { name: DATE_PICKER_LABEL });
  await input.fill(date);
  await input.press('Escape');
};

test.describe('DrivingList', () => {
  test.describe('Display, description, and translation', () => {
    test('renders date picker, parking radio group, and period accordion only after both are selected', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/drivinglist/standard?sub=paper');

      await expect(page.getByRole('textbox', { name: DATE_PICKER_LABEL })).toBeVisible();
      const parkingGroup = page.getByRole('radiogroup', { name: PARKING_LABEL });
      await expect(parkingGroup.getByRole('radio', { name: 'Ja' })).toBeVisible();
      await expect(parkingGroup.getByRole('radio', { name: 'Nei' })).toBeVisible();

      await expect(page.getByText(ACCORDION_HEADER)).toHaveCount(0);
      await fillDate(page, '02.06.2025');
      await expect(page.getByText(ACCORDION_HEADER)).toHaveCount(0);

      await parkingGroup.getByRole('radio', { name: 'Nei' }).check();
      await expect(page.getByText(ACCORDION_HEADER)).toBeVisible();

      const periodButton = page.getByRole('button', { name: '02. juni 2025 - 08. juni 2025' });
      await expect(periodButton).toBeVisible();
      await periodButton.click();

      await expect(page.getByRole('checkbox', { name: 'mandag 02. juni 2025' })).toBeVisible();
      await expect(page.getByRole('checkbox', { name: 'søndag 08. juni 2025' })).toBeVisible();
    });

    test('renders parking expense field directly below its checked date', async ({ page }) => {
      await visitForm(page, '/fyllut/drivinglist/standard?sub=paper');

      await fillDate(page, '02.06.2025');
      await page.getByRole('radio', { name: 'Ja' }).check();
      await page.getByRole('button', { name: '02. juni 2025 - 08. juni 2025' }).click();

      const tuesdayCheckbox = page.getByRole('checkbox', { name: 'tirsdag 03. juni 2025' });
      const wednesdayCheckbox = page.getByRole('checkbox', { name: 'onsdag 04. juni 2025' });
      await tuesdayCheckbox.check();

      const parkingInput = page.getByRole('textbox', { name: 'Parkeringsutgifter (kr)' });
      await expect(parkingInput).toBeVisible();

      const [tuesdayBox, parkingBox, wednesdayBox] = await Promise.all([
        tuesdayCheckbox.boundingBox(),
        parkingInput.boundingBox(),
        wednesdayCheckbox.boundingBox(),
      ]);
      expect(tuesdayBox).not.toBeNull();
      expect(parkingBox).not.toBeNull();
      expect(wednesdayBox).not.toBeNull();
      expect(parkingBox!.y).toBeGreaterThan(tuesdayBox!.y);
      expect(parkingBox!.y).toBeLessThan(wednesdayBox!.y);
    });

    test('renders description and additionalDescription and translates them to English', async ({ page }) => {
      await visitForm(page, '/fyllut/drivinglist/beskrivelse?sub=paper');

      await expect(page.getByText('Dette er en beskrivelse')).toBeVisible();
      await expect(page.getByText('Dette er utvidet beskrivelse')).toBeHidden();
      await page.getByRole('button', { name: 'mer' }).click();
      await expect(page.getByText('Dette er utvidet beskrivelse')).toBeVisible();

      await visitForm(page, '/fyllut/drivinglist/beskrivelse?sub=paper&lang=en');
      await expect(page.getByText('Dette er en beskrivelse (en)')).toBeVisible();
      await expect(page.getByRole('button', { name: 'mer (en)' })).toBeVisible();
    });
  });

  test.describe('Paper mode', () => {
    test('validates required date and numeric parking expenses', async ({ page }) => {
      await visitForm(page, '/fyllut/drivinglistcomplex?sub=paper');
      await startFromIntroPage(page, 'paper');

      await expect(page.getByRole('textbox', { name: DATE_PICKER_LABEL })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: PARKING_LABEL })).toBeVisible();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: ERROR_SUMMARY_HEADING })).toBeVisible();
      await page.getByRole('link', { name: `Du må fylle ut: ${DATE_PICKER_LABEL}` }).click();

      await fillDate(page, '15.05.2023');
      await page.getByRole('radio', { name: 'Ja' }).check();
      await page.getByRole('button', { name: '15. mai 2023 - 21. mai 2023' }).click();
      await page.getByRole('checkbox', { name: 'mandag 15. mai 2023' }).check();

      const parkingInput = page.getByRole('textbox', { name: PARKING_EXPENSES_LABEL });
      await parkingInput.fill('text');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: ERROR_SUMMARY_HEADING })).toBeVisible();
      await page.getByRole('link', { name: 'Parkeringsutgiftene for 15.05.2023 må være et gyldig beløp' }).click();

      await expect(parkingInput).toBeFocused();
      await parkingInput.fill('78');
      await expect(page.getByRole('heading', { name: ERROR_SUMMARY_HEADING })).toHaveCount(0);

      await parkingInput.fill('101');
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    });

    test('fills out driving list with parking expense and displays values in summary', async ({ page }) => {
      await visitForm(page, '/fyllut/drivinglistcomplex?sub=paper');
      await startFromIntroPage(page, 'paper');

      await fillDate(page, '15.05.2023');
      const parkingGroup = page.getByRole('radiogroup', { name: PARKING_LABEL });
      await expect(parkingGroup.getByRole('radio')).toHaveCount(2);
      await parkingGroup.getByRole('radio', { name: 'Ja' }).check();

      await page.getByRole('button', { name: '15. mai 2023 - 21. mai 2023' }).click();

      const dayGroup = page.getByRole('group', { name: DAY_PICKER_LABEL_WITH_PARKING });
      await expect(dayGroup.getByRole('checkbox')).toHaveCount(7);
      await dayGroup.getByRole('checkbox', { name: 'mandag 15. mai 2023' }).check();
      await dayGroup.getByRole('checkbox', { name: 'søndag 21. mai 2023' }).check();
      await dayGroup.getByRole('textbox', { name: PARKING_EXPENSES_LABEL }).first().fill('100');

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByText('mandag 15. mai 2023, parkeringsutgift: 100 kr')).toBeVisible();
      await expect(page.getByText('søndag 21. mai 2023')).toBeVisible();
    });

    test('adds periods up to maximum and removes a period', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2025-06-16T12:00:00Z'));

      await visitForm(page, '/fyllut/drivinglistcomplex?sub=paper');
      await startFromIntroPage(page, 'paper');

      await fillDate(page, '02.06.2025');
      await page.getByRole('radio', { name: 'Ja' }).check();

      await expect(page.getByRole('button', { name: 'Fjern periode' })).toHaveCount(0);
      await page.getByRole('button', { name: 'Legg til periode' }).click();
      await page.getByRole('button', { name: 'Legg til periode' }).click();

      await expect(page.getByRole('button', { name: PERIOD_BUTTON_PATTERN })).toHaveCount(3);
      await expect(page.getByRole('button', { name: 'Legg til periode' })).toHaveCount(0);

      await page.getByRole('button', { name: 'Fjern periode' }).click();
      await expect(page.getByRole('button', { name: PERIOD_BUTTON_PATTERN })).toHaveCount(2);
    });
  });

  test.describe('Digital mode', () => {
    test('fills out driving list from backend activities and displays values in summary', async ({ page }) => {
      await visitForm(page, '/fyllut/drivinglistcomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page, 'digital');
      await activities;

      await page
        .getByRole('radiogroup', { name: ACTIVITIES_LABEL })
        .getByRole('radio', { name: 'Arbeidstrening: 01. januar 2024 - 31. august 2024' })
        .check();

      await expect(page.getByRole('heading', { name: 'Dine aktiviteter' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Arbeidstrening' })).toBeVisible();
      await expect(page.getByText('Periode: 01. januar 2024 - 31. august 2024')).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Avklaring' })).toBeVisible();
      await expect(page.getByText('Periode: 01. februar 2024 - 31. mars 2024')).toBeVisible();
      await expect(page.getByText('Dagsats uten parkeringsavgift: 67 kr')).toHaveCount(2);

      await expect(
        page.getByRole('heading', { name: 'Perioder du tidligere har fått refundert reiseutgifter for' }),
      ).toBeVisible();
      await expect(page.getByText('01. januar 2024 - 07. januar 2024')).toBeVisible();

      await page.getByRole('button', { name: '08. januar 2024 - 14. januar 2024' }).click();
      await page.getByRole('button', { name: '15. januar 2024 - 21. januar 2024' }).click();

      const dayGroups = page.getByRole('group', { name: DAY_PICKER_LABEL_WITH_PARKING });
      await expect(dayGroups.first().getByRole('checkbox')).toHaveCount(7);
      await dayGroups.first().getByRole('checkbox', { name: 'lørdag 13. januar 2024' }).check();
      await dayGroups.first().getByRole('textbox', { name: PARKING_EXPENSES_LABEL }).fill('100');

      await expect(dayGroups.last().getByRole('checkbox')).toHaveCount(7);
      await dayGroups.last().getByRole('checkbox', { name: 'fredag 19. januar 2024' }).check();

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByText('lørdag 13. januar 2024, parkeringsutgift: 100 kr')).toBeVisible();
      await expect(page.getByText('fredag 19. januar 2024')).toBeVisible();
    });

    test('loads saved driving list dates and parking amounts from draft', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(
        page,
        `/fyllut/drivinglistcomplex/veiledning?sub=digital&innsendingsId=${SAVED_WITH_DATES_DRAFT_ID}`,
      );
      await activities;

      await expect(
        page.getByRole('radio', { name: 'Arbeidstrening: 01. januar 2024 - 31. august 2024' }),
      ).toBeChecked();

      await page.getByRole('button', { name: '08. januar 2024 - 14. januar 2024' }).click();
      await expect(page.getByRole('checkbox', { name: 'mandag 08. januar 2024' })).toBeChecked();
      await expect(page.getByRole('checkbox', { name: 'fredag 12. januar 2024' })).toBeChecked();
      const parkingInputs = page.getByRole('textbox', { name: PARKING_EXPENSES_LABEL });
      await expect(parkingInputs.nth(0)).toHaveValue('');
      await expect(parkingInputs.nth(1)).toHaveValue('50');

      await page.getByRole('button', { name: '15. januar 2024 - 21. januar 2024' }).click();
      await expect(page.getByRole('checkbox', { name: 'mandag 15. januar 2024' })).toBeChecked();
      await expect(parkingInputs.nth(2)).toHaveValue('100');
    });

    test('loads saved driving list without dates and shows no error alert', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(
        page,
        `/fyllut/drivinglistcomplex/veiledning?sub=digital&innsendingsId=${SAVED_NO_DATES_DRAFT_ID}`,
      );
      await activities;

      await expect(
        page.getByRole('radio', { name: 'Arbeidstrening: 01. januar 2024 - 31. august 2024' }),
      ).toBeChecked();
      await expect(page.getByRole('heading', { name: 'Dine aktiviteter' })).toBeVisible();
      await expect(page.getByText('Det oppstod en feil ved henting av aktiviteter.')).toHaveCount(0);
      await expect(page.getByText(/Du har ingen tilgjengelige perioder/)).toHaveCount(0);
    });

    test('shows info alert when all periods are in the future', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.activities', 'future-activities');

      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/drivinglistcomplex/veiledning?sub=digital');
      await activities;

      await page.getByRole('radio', { name: 'Arbeidstrening: 01. januar 2099 - 31. august 2099' }).check();
      await expect(
        page.getByText(
          'Du har ingen tilgjengelige perioder å levere kjøreliste for. Husk at det ikke er mulig å levere kjørelister for perioder frem i tid. Neste periode slutter 14. januar 2099',
        ),
      ).toBeVisible();
    });

    test('shows required activity validation error and expenses-too-high alert', async ({ page }) => {
      await visitForm(page, '/fyllut/drivinglistcomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page, 'digital');
      await activities;

      await saveAndContinue(page);
      await page.getByRole('link', { name: `Du må fylle ut: ${ACTIVITIES_LABEL}` }).click();

      const activityGroup = page.getByRole('radiogroup', { name: ACTIVITIES_LABEL });
      await expect(activityGroup).toBeFocused();
      await activityGroup.getByRole('radio', { name: 'Arbeidstrening: 01. januar 2024 - 31. august 2024' }).check();

      await page.getByRole('button', { name: '08. januar 2024 - 14. januar 2024' }).click();
      await page.getByRole('checkbox', { name: 'fredag 12. januar 2024' }).check();
      await page.getByRole('checkbox', { name: 'lørdag 13. januar 2024' }).check();
      await page.getByRole('checkbox', { name: 'søndag 14. januar 2024' }).check();

      const parkingInputs = page.getByRole('textbox', { name: PARKING_EXPENSES_LABEL });
      await parkingInputs.nth(0).fill('100');
      await parkingInputs.nth(1).fill('100');
      await parkingInputs.nth(2).fill('100');

      await expect(page.getByRole('heading', { name: EXPENSES_TOO_HIGH_HEADING })).toBeVisible();
    });

    test('renders no-vedtak alert and blocks continuing when backend returns no activities', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('innsending.activities', { json: [] });

      await visitForm(page, '/fyllut/drivinglistcomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page, 'digital');
      await activities;

      await expect(page.getByText(NO_VEDTAK_HEADING)).toBeVisible();
      await expect(page.getByText(NO_VEDTAK_BODY)).toBeVisible();

      await saveAndContinue(page);
      await expect(page.getByRole('link', { name: `Du må fylle ut: ${ACTIVITIES_LABEL}` })).toBeVisible();
    });

    test('blocks submitting when navigating directly to summary with no activities', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.activities', { json: [] });

      await visitForm(
        page,
        `/fyllut/drivinglistcomplex/oppsummering?sub=digital&innsendingsId=${SAVED_NO_DATES_DRAFT_ID}`,
      );
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await page.getByRole('button', { name: 'Send til Nav' }).click();

      await expect(page.getByRole('heading', { name: ERROR_SUMMARY_HEADING })).toBeVisible();
    });
  });
});
