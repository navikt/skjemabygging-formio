import { expect, test, type Page } from '@test';
import {
  componentByKey,
  editSummaryGroup,
  nextStep,
  saveAndContinue,
  showAllSteps,
  summaryGroup,
  visitForm,
} from '../../helpers/form';
import { expectedDataFetcherPdf } from './expected';
import { ENGLISH_DRAFT_ID } from './mocks';

const LABEL = 'Aktivitetsvelger';
const LABEL_WITH_DESCRIPTION = 'Aktivitetsvelger med beskrivelse';
const LABEL_WITH_OTHER = 'Aktivitetsvelger med annet';
const ATTACHMENT_LEGGER_VED_NAA = 'Jeg legger det ved dette skjemaet';
const ATTACHMENT_LEVERT_TIDLIGERE = 'Jeg har levert denne dokumentasjonen tidligere';
const ATTACHMENT_NEI = 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved';

const waitForActivities = (page: Page) =>
  page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname.endsWith('/fyllut/api/register-data/activities') &&
      response.request().method() === 'GET',
  );

const startFromIntroPage = async (page: Page) => {
  await page.getByRole('checkbox', { name: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.' }).check();
  await saveAndContinue(page);
};

const submitDigitalAndReadSubmission = async (page: Page) => {
  const submit = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application/'),
  );
  await page.getByRole('button', { name: 'Send til Nav' }).click();
  const response = await submit;
  expect(response.status(), await response.text()).toBe(200);
  return (response.request().postDataJSON() as { submission: { data: Record<string, unknown> } }).submission.data;
};

test.describe('DataFetcher', () => {
  test.describe('Display and translation', () => {
    test('renders fetched activities, showOther option, description, and additionalDescription', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcherdisplay/visning?sub=digital');
      await activities;

      const group = page.getByRole('group', { name: LABEL, exact: true });
      await expect(group.getByRole('checkbox')).toHaveCount(3);
      await expect(group.getByRole('checkbox', { name: 'Aktivitet 1' })).not.toBeChecked();
      await expect(group.getByRole('checkbox', { name: 'Aktivitet 2' })).toBeVisible();
      await expect(group.getByRole('checkbox', { name: 'Aktivitet 3' })).toBeVisible();
      await group.getByRole('checkbox', { name: 'Aktivitet 1' }).check();
      await expect(group.getByRole('checkbox', { name: 'Aktivitet 1' })).toBeChecked();

      const withOther = page.getByRole('group', { name: LABEL_WITH_OTHER });
      await expect(withOther.getByRole('checkbox')).toHaveCount(4);
      await expect(withOther.getByRole('checkbox', { name: 'Annet' })).toBeVisible();

      const withDescription = componentByKey(page, 'aktivitet2');
      await expect(withDescription.getByText('Dette er en beskrivelse')).toBeVisible();
      await expect(withDescription.getByRole('button', { name: 'mer' })).toBeVisible();
    });

    test('does not render in paper mode', async ({ page }) => {
      const registerDataRequests: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('/fyllut/api/register-data/')) {
          registerDataRequests.push(request.url());
        }
      });

      await visitForm(page, '/fyllut/datafetcherdisplay/visning?sub=paper');
      await expect(page.getByRole('heading', { name: 'Visning' })).toBeVisible();
      await expect(page.getByRole('group', { name: LABEL, exact: true })).toHaveCount(0);
      expect(registerDataRequests).toEqual([]);
    });

    test('translates label and description to English', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, `/fyllut/datafetcherdisplay/visning?sub=digital&lang=en&innsendingsId=${ENGLISH_DRAFT_ID}`);
      await activities;

      await expect(page.getByRole('group', { name: `${LABEL} (en)`, exact: true })).toBeVisible();
      await expect(componentByKey(page, 'aktivitet2').getByText('Dette er en beskrivelse (en)')).toBeVisible();
      await expect(page.getByRole('group', { name: `${LABEL_WITH_DESCRIPTION} (en)` })).toBeVisible();
    });
  });

  test.describe('Rendering outside container', () => {
    test('renders fetched activities when data exists', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
      await activities;

      await expect(page.getByRole('group', { name: LABEL }).getByRole('checkbox')).toHaveCount(3);
    });

    test('shows a message instead of the activity picker when there are no activities', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('registerData.activities', { json: [] });
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
      await activities;

      await expect(page.getByText('Ingen aktiviteter ble hentet', { exact: true })).toBeVisible();
      await expect(page.getByRole('group', { name: LABEL })).toHaveCount(0);
    });

    test('shows an error instead of the activity picker when the activity call fails', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('registerData.activities', { status: 500, json: { message: 'Internal server error' } });
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
      await activities;

      await expect(page.getByText('Kall for å hente aktiviteter feilet', { exact: true })).toBeVisible();
      await expect(page.getByText('Ingen aktiviteter ble hentet', { exact: true })).toHaveCount(0);
      await expect(page.getByRole('group', { name: LABEL })).toHaveCount(0);
    });
  });

  test.describe('Rendering inside container', () => {
    test('renders component and success alert when data exists', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
      await activities;

      await expect(page.getByText('Aktiviteter er hentet', { exact: true })).toBeVisible();
      await expect(page.getByRole('group', { name: LABEL }).getByRole('checkbox')).toHaveCount(3);
    });

    test('hides component and keeps success alert when data is empty', async ({ page, mockEndpoint }) => {
      await mockEndpoint('registerData.activities', { json: [] });
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
      await activities;

      await expect(page.getByText('Aktiviteter er hentet', { exact: true })).toBeVisible();
      await expect(page.getByRole('group', { name: LABEL })).toHaveCount(0);
    });

    test('hides component and shows error alert when backend fails', async ({ page, mockEndpoint }) => {
      await mockEndpoint('registerData.activities', { status: 500, json: { message: 'Internal server error' } });
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
      await activities;

      await expect(page.getByText('Kall for å hente aktiviteter feilet', { exact: true })).toBeVisible();
      await expect(page.getByRole('group', { name: LABEL })).toHaveCount(0);
    });
  });

  test.describe('Annet option', () => {
    test('renders Annet option when data exists and evaluates selected OTHER conditional', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcherannet/veiledning?sub=digital');
      await activities;

      const group = page.getByRole('group', { name: LABEL });
      await expect(group.getByRole('checkbox')).toHaveCount(4);
      await expect(page.getByText('Du har valgt annen aktivitet')).toHaveCount(0);

      await group.getByRole('checkbox', { name: 'Annet' }).check();
      await expect(page.getByText('Du har valgt annen aktivitet')).toBeVisible();
    });

    test('does not render Annet option when API returns empty list', async ({ page, mockEndpoint }) => {
      await mockEndpoint('registerData.activities', { json: [] });
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcherannet/veiledning?sub=digital');
      await activities;

      await expect(page.getByRole('group', { name: LABEL })).toHaveCount(0);
      await expect(page.getByText('Ingen aktiviteter ble hentet')).toBeVisible();
    });
  });

  test.describe('Validation', () => {
    test('displays validation error, focuses group from error link, and clears error after checking', async ({
      page,
    }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
      await activities;

      await saveAndContinue(page);
      const errorLink = page.getByRole('link', { name: `Du må fylle ut: ${LABEL}` });
      await expect(errorLink).toBeVisible();
      await errorLink.click();

      const group = page.getByRole('group', { name: LABEL });
      await expect(group).toBeFocused();
      await group.getByRole('checkbox', { name: 'Aktivitet 1' }).check();
      await expect(errorLink).toHaveCount(0);

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
    });

    test('skips required validation when data is empty', async ({ page, mockEndpoint }) => {
      await mockEndpoint('registerData.activities', { json: [] });
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
      await activities;

      await saveAndContinue(page);
      await expect(page.getByRole('link', { name: `Du må fylle ut: ${LABEL}` })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
    });

    test('disregards required validation when fetch fails', async ({ page, mockEndpoint }) => {
      await mockEndpoint('registerData.activities', { status: 500, json: { message: 'Internal server error' } });
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
      await activities;

      await expect(page.getByText('Kall for å hente aktiviteter feilet')).toBeVisible();
      await saveAndContinue(page);
      await expect(page.getByRole('link', { name: `Du må fylle ut: ${LABEL}` })).toHaveCount(0);
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
    });
  });

  test.describe('Conditionals and paper mode', () => {
    test('shows conditional alert referring to checked activity type', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
      await activities;

      await expect(page.getByText('Du har valgt aktivitet med type TILTAK')).toHaveCount(0);
      await page.getByRole('group', { name: LABEL }).getByRole('checkbox', { name: 'Aktivitet 3' }).check();
      await expect(page.getByText('Du har valgt aktivitet med type TILTAK')).toBeVisible();
    });

    test('hides component without fetching data, skips validation, and evaluates fetchDisabled in paper mode', async ({
      page,
    }) => {
      const registerDataRequests: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('/fyllut/api/register-data/')) {
          registerDataRequests.push(request.url());
        }
      });

      await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=paper');

      await expect(page.getByText('Ingen aktiviteter ble hentet')).toBeVisible();
      await expect(page.getByRole('group', { name: LABEL })).toHaveCount(0);
      expect(registerDataRequests).toHaveLength(0);

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();

      await page
        .getByRole('radiogroup', { name: /Faktura fra SFO/ })
        .getByRole('radio', { name: ATTACHMENT_LEGGER_VED_NAA })
        .check();
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: ATTACHMENT_NEI })
        .check();

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    });
  });

  test.describe('Summary page and PDF', () => {
    const openSummaryWithFirstActivity = async (page: Page) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/datafetchercontainer/aktivitetsoversikt?sub=digital');
      await activities;

      await page.getByRole('group', { name: LABEL }).getByRole('checkbox', { name: 'Aktivitet 1' }).check();
      await saveAndContinue(page);
      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering' }).click();
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    };

    test('shows selected activity in summary and allows editing selected activities', async ({ page }) => {
      await openSummaryWithFirstActivity(page);

      const activitySummary = summaryGroup(page, 'Velg aktivitet');
      await expect(activitySummary.getByRole('listitem')).toHaveText(['Aktivitet 1']);

      await editSummaryGroup(page, 'Velg aktivitet');
      const group = page.getByRole('group', { name: LABEL });
      await expect(group.getByRole('checkbox', { name: 'Aktivitet 1' })).toBeChecked();
      await expect(group.getByRole('checkbox', { name: 'Aktivitet 2' })).not.toBeChecked();
      await expect(group.getByRole('checkbox', { name: 'Aktivitet 3' })).not.toBeChecked();
      await group.getByRole('checkbox', { name: 'Aktivitet 3' }).check();

      await saveAndContinue(page);
      await page.getByRole('link', { name: 'Oppsummering' }).click();
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      await expect(summaryGroup(page, 'Velg aktivitet').getByRole('listitem')).toHaveText([
        'Aktivitet 1',
        'Aktivitet 3',
      ]);
    });

    test('includes aktivitetsvelger in pdfFormData on submit', async ({ page, expectMockRequest }) => {
      await openSummaryWithFirstActivity(page);

      await page.getByRole('link', { name: 'Vedlegg' }).click();
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: ATTACHMENT_NEI })
        .check();

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();

      await submitDigitalAndReadSubmission(page);
      await expectMockRequest('familiePdf.createPdf', expectedDataFetcherPdf);
    });
  });

  test.describe('Attachments with conditional using dataFetcher util', () => {
    test('includes conditional attachment when matching activity type is selected', async ({ page, mockEndpoint }) => {
      await mockEndpoint('registerData.activities', 'two-activities');

      await visitForm(page, '/fyllut/datafetchercheckcondition?sub=digital');
      await startFromIntroPage(page);
      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
      const activities = waitForActivities(page);
      await saveAndContinue(page);
      await activities;

      await page.getByRole('textbox', { name: 'Startdato (dd.mm.åååå)' }).fill('31.12.2000');
      const group = page.getByRole('group', { name: /Aktivitetsvelger.*/ });
      await expect(group.getByRole('checkbox')).toHaveCount(2);
      await group.getByRole('checkbox', { name: /Helse.*/ }).check();
      await saveAndContinue(page);

      await page.getByRole('textbox', { name: 'Hvor mange aktiviteter er aktuelle?' }).fill('2');
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /Uttalelse fra lege/ })
        .getByRole('radio', { name: ATTACHMENT_LEVERT_TIDLIGERE })
        .check();
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: ATTACHMENT_NEI })
        .check();
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      const submissionData = await submitDigitalAndReadSubmission(page);
      expect(submissionData.hvorMangeAktiviteterErAktuelle).toBe(2);
      expect(submissionData.uttalelseFraLege).toMatchObject({ type: 'default' });
      expect(submissionData.annenDokumentasjon).toHaveLength(1);
    });

    test('excludes conditional attachment when non-matching activity type is selected', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('registerData.activities', 'two-activities');

      await visitForm(page, '/fyllut/datafetchercheckcondition?sub=digital');
      await startFromIntroPage(page);
      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
      const activities = waitForActivities(page);
      await saveAndContinue(page);
      await activities;

      await page.getByRole('textbox', { name: 'Startdato (dd.mm.åååå)' }).fill('31.12.2000');
      const group = page.getByRole('group', { name: /Aktivitetsvelger.*/ });
      await expect(group.getByRole('checkbox')).toHaveCount(2);
      await group.getByRole('checkbox', { name: /Utdanning.*/ }).check();
      await saveAndContinue(page);

      await page.getByRole('textbox', { name: 'Hvor mange aktiviteter er aktuelle?' }).fill('2');
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: /Uttalelse fra lege/ })).toHaveCount(0);
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: ATTACHMENT_NEI })
        .check();
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
      const submissionData = await submitDigitalAndReadSubmission(page);
      expect(submissionData.hvorMangeAktiviteterErAktuelle).toBe(2);
      expect(submissionData.uttalelseFraLege).toBeUndefined();
      expect(submissionData.annenDokumentasjon).toHaveLength(1);
    });
  });
});
