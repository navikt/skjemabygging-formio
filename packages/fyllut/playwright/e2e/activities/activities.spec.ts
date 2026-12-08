import type { SubmissionActivity, SubmissionMaalgruppe } from '@navikt/skjemadigitalisering-shared-domain';
import { expect, test, type Page } from '@test';
import { componentByKey, expectSummaryGroup, nextStep, saveAndContinue, visitForm } from '../../helpers/form';
import { ENGLISH_DRAFT_ID, SAVED_MAALGRUPPE_DRAFT_ID } from './mocks';

const ACTIVITIES_LABEL = 'Hvilken aktivitet søker du om støtte i forbindelse med?';
const ACTIVITIES_LABEL_EN = 'What activity are you applying for support for?';
const DEFAULT_ACTIVITY_TEXT = 'Ingen relevant aktivitet registrert på meg';
const ERROR_CONTINUE_TEXT =
  'Det oppstod en feil ved henting av aktiviteter. Du kan fortsatt gå videre uten å velge aktivitet';
const DEFAULT_ACTIVITY: SubmissionActivity = {
  aktivitetId: 'ingenAktivitet',
  text: DEFAULT_ACTIVITY_TEXT,
};
const SINGLE_ACTIVITY_TEXT = 'Arbeidstrening: 01. desember 2023 - 06. april 2024';
const PREFILLED_MAALGRUPPE = {
  gyldighetsperiode: { fom: '2024-01-01', tom: '2024-05-13' },
  maalgruppetype: 'ARBSOKERE',
  maalgruppenavn: 'Arbeidssøker',
};

const waitForActivities = (page: Page) =>
  page.waitForResponse(
    (response) => response.url().includes('/fyllut/api/send-inn/activities') && response.request().method() === 'GET',
  );

const startFromIntroPage = async (page: Page, submissionMethod: 'digital' | 'paper' = 'digital') => {
  await page.getByRole('checkbox', { name: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.' }).check();
  if (submissionMethod === 'paper') {
    await nextStep(page);
  } else {
    await saveAndContinue(page);
  }
};

const expectActivitySummary = (page: Page, activityValue: string) =>
  expectSummaryGroup(page, 'Aktiviteter', [
    { label: 'Fødselsnummer eller d-nummer', value: '088427 48500' },
    { label: ACTIVITIES_LABEL, value: activityValue },
  ]);

const completeAttachmentsAndSubmit = async (page: Page) => {
  await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
  await page
    .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
    .getByRole('radio', { name: 'Jeg laster opp dette senere' })
    .check();
  await saveAndContinue(page);

  await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
};

const submitDigitalAndReadActivityData = async (page: Page) => {
  const submit = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application/'),
  );
  await page.getByRole('button', { name: 'Send til Nav' }).click();
  const response = await submit;
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();

  const body = response.request().postDataJSON() as {
    submission: {
      data: {
        container: {
          aktivitet: SubmissionActivity;
          maalgruppe: SubmissionMaalgruppe;
        };
      };
    };
  };
  return body.submission.data.container;
};

test.describe('Activities', () => {
  test.describe('Display and translation', () => {
    test('allows selecting a fetched or default activity and renders descriptions', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/activities/visning?sub=digital');
      await activities;

      const group = page.getByRole('radiogroup', { name: ACTIVITIES_LABEL });
      await group.getByRole('radio', { name: SINGLE_ACTIVITY_TEXT }).check();
      await expect(group.getByRole('radio', { name: SINGLE_ACTIVITY_TEXT })).toBeChecked();

      await group.getByRole('radio', { name: DEFAULT_ACTIVITY_TEXT }).check();
      await expect(group.getByRole('radio', { name: DEFAULT_ACTIVITY_TEXT })).toBeChecked();

      const withDescription = componentByKey(page, 'aktivitet2');
      await expect(withDescription.getByText('Dette er en beskrivelse')).toBeVisible();
      await expect(withDescription.getByText('Dette er utvidet beskrivelse')).toBeHidden();
      await withDescription.getByRole('button', { name: 'mer' }).click();
      await expect(withDescription.getByText('Dette er utvidet beskrivelse')).toBeVisible();
    });

    test('translates label and description to English', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, `/fyllut/activities/visning?sub=digital&lang=en&innsendingsId=${ENGLISH_DRAFT_ID}`);
      await activities;

      await expect(page.getByRole('radiogroup', { name: ACTIVITIES_LABEL_EN })).toBeVisible();
      await expect(componentByKey(page, 'aktivitet2').getByText('Dette er en beskrivelse (en)')).toBeVisible();
    });
  });

  test.describe('Paper mode', () => {
    test('does not render the activity component in paper mode', async ({ page }) => {
      const activityRequests: string[] = [];
      page.on('request', (request) => {
        if (request.url().includes('/fyllut/api/send-inn/activities')) {
          activityRequests.push(request.url());
        }
      });

      await visitForm(page, '/fyllut/activitiescomplex?sub=paper');
      await startFromIntroPage(page, 'paper');

      await expect(page.getByRole('heading', { name: 'Aktiviteter' })).toBeVisible();
      await expect(page.getByRole('radiogroup', { name: ACTIVITIES_LABEL })).toHaveCount(0);
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
      expect(activityRequests).toEqual([]);
    });
  });

  test.describe('Activities from backend', () => {
    test('renders backend and default activity options, shows selected activity in summary, and submits values', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/activitiescomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page);
      await activities;

      const group = page.getByRole('radiogroup', { name: ACTIVITIES_LABEL });
      await expect(group.getByRole('radio')).toHaveCount(2);
      await expect(group.getByRole('radio', { name: DEFAULT_ACTIVITY_TEXT })).toBeVisible();

      await group.getByRole('radio', { name: SINGLE_ACTIVITY_TEXT }).check();
      await saveAndContinue(page);

      await completeAttachmentsAndSubmit(page);
      await expectActivitySummary(page, SINGLE_ACTIVITY_TEXT);

      const submitted = await submitDigitalAndReadActivityData(page);
      expect(submitted.aktivitet).toMatchObject({
        aktivitetId: '130892484',
        periode: { fom: '2023-12-01', tom: '2024-04-06' },
        maalgruppe: {
          maalgruppetype: 'ARBSOKERE',
          gyldighetsperiode: { fom: '2023-01-01', tom: '2024-05-13' },
        },
      });
      expect(submitted.maalgruppe.prefilled).toMatchObject(PREFILLED_MAALGRUPPE);
      expect(submitted.maalgruppe.calculated).toEqual({ maalgruppetype: 'ANNET' });
    });

    test('replaces saved prefilled maalgruppe with latest prefill value on submit', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.activities', 'multiple-activities');

      const activities = waitForActivities(page);
      await visitForm(
        page,
        `/fyllut/activitiescomplex/aktiviteter?sub=digital&innsendingsId=${SAVED_MAALGRUPPE_DRAFT_ID}`,
      );
      await activities;

      const group = page.getByRole('radiogroup', { name: ACTIVITIES_LABEL });
      await expect(group.getByRole('radio', { name: DEFAULT_ACTIVITY_TEXT })).toBeChecked();

      await saveAndContinue(page);
      await completeAttachmentsAndSubmit(page);
      await expectActivitySummary(page, DEFAULT_ACTIVITY_TEXT);

      const submitted = await submitDigitalAndReadActivityData(page);
      expect(submitted.aktivitet.aktivitetId).toBe(DEFAULT_ACTIVITY.aktivitetId);
      expect(submitted.aktivitet.periode?.fom).toBeUndefined();
      expect(submitted.aktivitet.periode?.tom).toBeUndefined();
      expect(submitted.maalgruppe.prefilled).toMatchObject({
        maalgruppetype: 'ARBSOKERE',
        gyldighetsperiode: { fom: '2024-01-01', tom: '2024-05-13' },
      });
      expect(submitted.maalgruppe.calculated).toEqual({ maalgruppetype: 'ANNET' });
    });

    test('allows changing saved activity and submits the newly selected activity and maalgruppe', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('innsending.activities', 'multiple-activities');

      const activities = waitForActivities(page);
      await visitForm(
        page,
        `/fyllut/activitiescomplex/aktiviteter?sub=digital&innsendingsId=${SAVED_MAALGRUPPE_DRAFT_ID}`,
      );
      await activities;

      const group = page.getByRole('radiogroup', { name: ACTIVITIES_LABEL });
      await expect(group.getByRole('radio', { name: DEFAULT_ACTIVITY_TEXT })).toBeChecked();
      await group.getByRole('radio', { name: /Avklaring/ }).check();

      await saveAndContinue(page);
      await completeAttachmentsAndSubmit(page);
      await expectActivitySummary(page, 'Avklaring: 01. februar 2024 - 30. april 2024');

      const submitted = await submitDigitalAndReadActivityData(page);
      expect(submitted.aktivitet).toMatchObject({
        aktivitetId: '142075139',
        periode: { fom: '2024-02-01', tom: '2024-04-30' },
        maalgruppe: {
          maalgruppetype: 'ENSFORUTD',
          gyldighetsperiode: { fom: '2024-02-01', tom: '2024-06-01' },
        },
      });
      expect(submitted.maalgruppe.prefilled).toMatchObject({
        maalgruppetype: 'ARBSOKERE',
        gyldighetsperiode: { fom: '2024-01-01', tom: '2024-05-13' },
      });
      expect(submitted.maalgruppe.calculated).toEqual({ maalgruppetype: 'ANNET' });
    });
  });

  test.describe('Conditionals on maalgruppe', () => {
    test('hides warning when maalgruppe is prefilled', async ({ page }) => {
      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/activitiescomplex/aktiviteter?sub=digital');
      await activities;

      await expect(page.getByText('Målgruppe ble ikke preutfylt')).toHaveCount(0);
    });

    test('shows warning when maalgruppe is not prefilled', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.prefillData', { json: {} });

      const activities = waitForActivities(page);
      await visitForm(page, '/fyllut/activitiescomplex/aktiviteter?sub=digital');
      await activities;

      await expect(page.getByText('Målgruppe ble ikke preutfylt')).toBeVisible();
    });
  });

  test.describe('No activities from backend', () => {
    test('renders default activity as a single checkbox and submits ANNET with prefilled maalgruppe', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('innsending.activities', { json: [] });

      await visitForm(page, '/fyllut/activitiescomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page);
      await activities;

      const group = page.getByRole('group', { name: ACTIVITIES_LABEL });
      await expect(group.getByRole('checkbox')).toHaveCount(1);
      await expect(group.getByRole('checkbox', { name: SINGLE_ACTIVITY_TEXT })).toHaveCount(0);

      await group.getByRole('checkbox', { name: DEFAULT_ACTIVITY_TEXT }).check();
      await saveAndContinue(page);

      await completeAttachmentsAndSubmit(page);
      await expectActivitySummary(page, DEFAULT_ACTIVITY_TEXT);

      const submitted = await submitDigitalAndReadActivityData(page);
      expect(submitted.aktivitet.aktivitetId).toBe(DEFAULT_ACTIVITY.aktivitetId);
      expect(submitted.maalgruppe.prefilled).toMatchObject(PREFILLED_MAALGRUPPE);
      expect(submitted.maalgruppe.calculated).toEqual({ maalgruppetype: 'ANNET' });
    });

    test('submits ANNET without prefilled maalgruppe when prefill omits maalgruppe', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.activities', { json: [] });
      await mockEndpoint('innsending.prefillData', 'without-maalgruppe');

      await visitForm(page, '/fyllut/activitiescomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page);
      await activities;

      await page.getByRole('checkbox', { name: DEFAULT_ACTIVITY_TEXT }).check();
      await saveAndContinue(page);

      await completeAttachmentsAndSubmit(page);
      await expectActivitySummary(page, DEFAULT_ACTIVITY_TEXT);

      const submitted = await submitDigitalAndReadActivityData(page);
      expect(submitted.aktivitet.aktivitetId).toBe(DEFAULT_ACTIVITY.aktivitetId);
      expect(submitted.maalgruppe.prefilled).toBeFalsy();
      expect(submitted.maalgruppe.calculated).toEqual({ maalgruppetype: 'ANNET' });
    });
  });

  test.describe('Error and validation', () => {
    test('shows default activity checkbox and info alert when fetching activities fails', async ({
      page,
      mockEndpoint,
    }) => {
      await mockEndpoint('innsending.activities', { status: 500 });

      await visitForm(page, '/fyllut/activitiescomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page);
      await activities;

      await expect(page.getByText(ACTIVITIES_LABEL)).toBeVisible();
      await expect(page.getByRole('checkbox')).toHaveCount(1);
      await expect(page.getByRole('checkbox', { name: SINGLE_ACTIVITY_TEXT })).toHaveCount(0);
      await expect(page.getByRole('checkbox', { name: DEFAULT_ACTIVITY_TEXT })).toBeVisible();
      await expect(page.getByText(ERROR_CONTINUE_TEXT)).toBeVisible();
    });

    test('shows validation error when continuing without selecting an activity', async ({ page }) => {
      await visitForm(page, '/fyllut/activitiescomplex?sub=digital');
      const activities = waitForActivities(page);
      await startFromIntroPage(page);
      await activities;

      await saveAndContinue(page);
      await expect(page.getByRole('link', { name: `Du må fylle ut: ${ACTIVITIES_LABEL}` })).toBeVisible();
    });
  });
});
