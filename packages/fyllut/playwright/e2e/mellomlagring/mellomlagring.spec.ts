import { expect, skipUnlessBuilt, test, type Page } from '@test';
import { readDraftDocument } from '../../helpers/draft';
import {
  editSummaryGroup,
  expectSummaryGroup,
  nextStep,
  saveAndContinue,
  showAllSteps,
  visitForm,
} from '../../helpers/form';

const VALID_MAIN_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc3';
const EXTRA_VALUES_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc4';
const INTRO_DRAFT_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc5';
const MAIN_V2_DRAFT_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc6';
const UPDATE_ERROR_ID = 'f99dc639-add1-468f-b4bb-961cdfd1e599';
const SELECT_COMPLETE_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b6';
const SELECT_PARTIAL_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b7';
const SELECT_INVALID_COUNTRY_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b8';
const SELECT_INVALID_INSTRUMENT_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b9';
const LEGACY_COMPLETE_ID = '2db25aab-3524-4426-a333-489542bf16bf';
const LEGACY_INCOMPLETE_ID = '2db25aab-3524-4426-a333-489542bf16c0';

const SUMMARY_VALIDATION_MESSAGE = 'Du har ikke fylt ut all nødvendig informasjon';
const DELETE_DRAFT_ERROR = 'Vi klarte ikke å slette den lagrede søknaden. Vennligst prøv igjen senere.';
const SAVE_DRAFT_ERROR = 'Vi klarte ikke å lagre søknaden. Vennligst prøv igjen senere.';

const openSummaryInStepper = async (page: Page) => {
  await showAllSteps(page);
  await page.getByRole('link', { name: 'Oppsummering' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
};

const watchSubmitAttempts = async (page: Page) => {
  const attempts: string[] = [];
  await page.route('**/fyllut/api/send-inn/digital-application/*', async (route) => {
    if (route.request().method() === 'POST' && !route.request().url().includes('/attachments/')) {
      attempts.push(route.request().url());
    }
    await route.continue();
  });
  return attempts;
};

const expectSummaryValidationToBlockSubmission = async (page: Page, submitAttempts: string[]) => {
  await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
  const errorSummary = page.getByTestId('error-summary');
  await expect(errorSummary).toBeVisible();
  await expect(errorSummary.getByRole('heading', { name: 'For å gå videre må du rette opp følgende:' })).toBeFocused();
  await expect(page).not.toHaveURL(/\/kvittering/);
  expect(submitAttempts).toEqual([]);
};

const cancelAndConfirmDialog = async (
  page: Page,
  triggerName: string,
  dialogBody: string | RegExp,
  cancelLabel: string,
  confirmLabel: string,
) => {
  await page.getByRole('button', { name: triggerName }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(dialogBody)).toBeVisible();
  await dialog.getByRole('button', { name: cancelLabel }).click();
  await expect(dialog).toHaveCount(0);

  await page.getByRole('button', { name: triggerName }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(dialogBody)).toBeVisible();
  await dialog.getByRole('button', { name: confirmLabel }).click();
};

const expectMainFormSubmission = (submission: { data: Record<string, unknown>; attachments: unknown[] }) => {
  expect(submission.data).toMatchObject({
    onskerDuAFaGavenInnpakket: 'nei',
    hvordanOnskerDuAMottaPakken: { label: 'På døra', value: 'paDora' },
    oppmotebekreftelse: {
      attachmentId: 'eijyzy',
      navId: 'eijyzy',
      type: 'default',
      value: 'ettersender',
      title: 'Oppmøtebekreftelse',
    },
    bekreftelsePaAtDuAvHelsemessigeArsakerMaBenytteDyrereTransport: {
      attachmentId: 'e3dw1sg',
      navId: 'e3dw1sg',
      type: 'default',
      value: 'ettersender',
      title: 'Bekreftelse på at du av helsemessige årsaker må benytte dyrere transport',
    },
    annenDokumentasjon: [
      {
        attachmentId: 'em26fir',
        navId: 'em26fir',
        type: 'other',
        value: 'nei',
        title: 'Annet',
      },
    ],
  });
  expect(submission.attachments).toEqual([]);
};

const expectSelectFormAttachments = (submissionData: Record<string, unknown>) => {
  expect(submissionData.kursbevisPaFullfortPianoopplaering).toMatchObject({
    attachmentId: 'e772p7',
    navId: 'e772p7',
    type: 'default',
    value: 'ettersender',
    title: 'Kursbevis',
  });
  expect(submissionData.annenDokumentasjon).toMatchObject([
    {
      attachmentId: 'e9er54e',
      navId: 'e9er54e',
      type: 'other',
      value: 'nei',
      title: 'Annet',
    },
  ]);
};

test.describe('Mellomlagring', () => {
  test.describe('When submission method is "paper"', () => {
    test('navigates directly to and renders summary page even though submission is empty', async ({ page }) => {
      await visitForm(page, '/fyllut/mellomlagringmain/oppsummering?sub=paper&lang=nb-NO');
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    });

    test('does not fetch or update mellomlagring', async ({ page }) => {
      const draftRequests: string[] = [];
      page.on('request', (request) => {
        if (
          (request.method() === 'POST' || request.method() === 'PUT') &&
          request.url().includes('/fyllut/api/send-inn/soknad')
        ) {
          draftRequests.push(`${request.method()} ${request.url()}`);
        }
      });

      await visitForm(page, '/fyllut/mellomlagringmain?sub=paper');
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Valgfrie opplysninger' })).toBeVisible();

      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
        .getByRole('radio', { name: 'Ja' })
        .check();
      await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: 'Ønsker du å få gaven innpakket' })
        .getByRole('radio', { name: 'Nei' })
        .check();
      await nextStep(page);

      const deliveryCombo = page.getByRole('combobox', { name: 'Hvordan ønsker du å motta pakken?' });
      await deliveryCombo.click();
      await page.getByRole('option', { name: 'På døra' }).click();
      await nextStep(page);
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: /Ja, jeg legger det ved denne søknaden|Jeg legger det ved dette skjemaet/ })
        .check();
      await page
        .getByRole('radiogroup', { name: 'Oppmøtebekreftelse' })
        .getByRole('radio', { name: 'Jeg har levert denne dokumentasjonen tidligere' })
        .check();
      await page
        .getByRole('radiogroup', {
          name: 'Bekreftelse på at du av helsemessige årsaker må benytte dyrere transport',
        })
        .getByRole('radio', { name: 'Jeg har levert denne dokumentasjonen tidligere' })
        .check();
      await nextStep(page);

      await expect(page.getByRole('button', { name: 'Lagre utkast og fortsett senere' })).toHaveCount(0);
      expect(draftRequests).toEqual([]);
    });
  });

  test.describe('When submission method is "digital"', () => {
    test('creates and updates mellomlagring across steps', async ({ page, expectMockRequest, clearMockRequests }) => {
      await visitForm(page, '/fyllut/mellomlagringmain?sub=digital');

      const createDraft = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      const createResponse = await createDraft;
      expect(createResponse.status()).toBe(200);
      const { innsendingsId } = await createResponse.json();
      await expect(page.getByRole('heading', { level: 2, name: 'Valgfrie opplysninger' })).toBeVisible();
      const created = await expectMockRequest('innsending.createDraft', {
        skjemanr: 'testMellomlagring',
        skjemaPath: 'mellomlagringmain',
        spraak: 'nb',
        mellomlagringDager: 28,
      });
      expect(readDraftDocument(created).language).toBe('nb');

      const updateStep1 = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await updateStep1).status()).toBe(200);

      await page
        .getByRole('radiogroup', { name: 'Ønsker du å få gaven innpakket' })
        .getByRole('radio', { name: 'Nei' })
        .check();
      await clearMockRequests('innsending.updateDraft');
      const updateStep2 = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await updateStep2).status()).toBe(200);
      const giftUpdate = await expectMockRequest('innsending.updateDraft', { innsendingsId });
      expect(giftUpdate.path).toContain(innsendingsId);
      expect(readDraftDocument(giftUpdate).data.data).toMatchObject({ onskerDuAFaGavenInnpakket: 'nei' });
      await clearMockRequests('innsending.updateDraft');

      const deliveryCombo = page.getByRole('combobox', { name: 'Hvordan ønsker du å motta pakken?' });
      await deliveryCombo.click();
      await page.getByRole('option', { name: 'På døra' }).click();
      const updateStep3 = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await updateStep3).status()).toBe(200);
      const deliveryUpdate = await expectMockRequest('innsending.updateDraft', { innsendingsId });
      expect(readDraftDocument(deliveryUpdate).data.data).toMatchObject({
        onskerDuAFaGavenInnpakket: 'nei',
        hvordanOnskerDuAMottaPakken: { value: 'paDora', label: 'På døra' },
      });

      const updateStep4 = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await updateStep4).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: /Nei, jeg har ingen ekstra dokumentasjon/ })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Oppmøtebekreftelse/ })
        .getByRole('radio', { name: /ettersender dokumentasjonen senere|laster opp dette senere/ })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Bekreftelse på at du av helsemessige/ })
        .getByRole('radio', { name: /ettersender dokumentasjonen senere|laster opp dette senere/ })
        .check();

      await clearMockRequests('innsending.updateDraft');
      const updateStep5 = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await saveAndContinue(page);
      expect((await updateStep5).status()).toBe(200);
      const attachmentsUpdate = await expectMockRequest('innsending.updateDraft', { innsendingsId });
      expect(readDraftDocument(attachmentsUpdate).data.data).toMatchObject({
        annenDokumentasjon: [expect.objectContaining({ value: 'nei' })],
        oppmotebekreftelse: expect.objectContaining({ value: 'ettersender' }),
        bekreftelsePaAtDuAvHelsemessigeArsakerMaBenytteDyrereTransport: expect.objectContaining({
          value: 'ettersender',
        }),
      });

      await expect(page.getByRole('button', { name: 'Lagre utkast og fortsett senere' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Avbryt og slett' })).toBeVisible();
    });

    test('fetches mellomlagring and starts from the intro page when url contains innsendingsId', async ({ page }) => {
      await visitForm(page, `/fyllut/mellomlagringmain?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`);

      await expect(page).toHaveURL(new RegExp(`innsendingsId=${VALID_MAIN_ID}`));
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();

      await saveAndContinue(page);
      await expect(page).toHaveURL(new RegExp(`/valgfrieOpplysninger.*innsendingsId=${VALID_MAIN_ID}`));
      await expect(page.getByText(/^Sist lagret \d{2}\.\d{2}\.\d{4}/)).toBeVisible();
    });

    test('renders translated intro page texts when opening a draft', async ({ page }) => {
      await visitForm(page, `/fyllut/mellomlagringintro?sub=digital&innsendingsId=${INTRO_DRAFT_ID}`);

      await expect(
        page.getByRole('checkbox', { name: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.' }),
      ).toBeVisible();
      await expect(page.getByText('introPage.selfDeclaration.inputLabel')).toHaveCount(0);
    });

    test('redirects to form not found page when draft is not found', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.getDraft', { status: 404 });
      await visitForm(page, `/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${VALID_MAIN_ID}`);

      await expect(page).toHaveURL(/\/fyllut\/soknad-ikke-funnet$/);
    });

    test('shows an error when deleting mellomlagring fails', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.deleteDigitalApplication', { status: 500 });
      await visitForm(page, `/fyllut/mellomlagringmain/gave?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`);
      await expect(page.getByRole('radiogroup', { name: 'Ønsker du å få gaven innpakket' })).toBeVisible();

      const deleteResponse = page.waitForResponse(
        (response) =>
          response.request().method() === 'DELETE' &&
          response.url().includes(`/fyllut/api/send-inn/soknad/${VALID_MAIN_ID}`),
      );
      await cancelAndConfirmDialog(
        page,
        'Avbryt og slett',
        'Alle opplysningene du har fylt ut vil bli slettet.',
        'Nei, fortsett utfylling',
        'Ja, avbryt og slett utkast',
      );
      expect((await deleteResponse).status()).toBe(500);
      await expect(page.getByText(DELETE_DRAFT_ERROR)).toBeVisible();
    });

    test('shows an error when saving mellomlagring before cancelling fails', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.updateDraft', { status: 500 });
      await visitForm(page, `/fyllut/mellomlagringmain/gave?sub=digital&innsendingsId=${UPDATE_ERROR_ID}&lang=nb-NO`);
      await expect(page.getByRole('radiogroup', { name: 'Ønsker du å få gaven innpakket' })).toBeVisible();

      const updateResponse = page.waitForResponse(
        (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await cancelAndConfirmDialog(
        page,
        'Lagre utkast og fortsett senere',
        /10\.01\.2024/,
        'Nei, fortsett utfylling',
        'Ja, lagre og fortsett senere',
      );
      expect((await updateResponse).status()).toBe(500);
      await expect(page.getByText(SAVE_DRAFT_ERROR)).toBeVisible();
    });

    test.describe('When partially filling out a form', () => {
      test('navigates to first component with validation error from summary', async ({ page }) => {
        const submitAttempts = await watchSubmitAttempts(page);
        await visitForm(page, '/fyllut/mellomlagringpartial?sub=digital');

        await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
        await saveAndContinue(page);
        await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();

        await openSummaryInStepper(page);
        await expectSummaryValidationToBlockSubmission(page, submitAttempts);

        await page.getByRole('button', { name: 'Fortsett utfylling' }).first().click();
        await expect(
          page.getByRole('radiogroup', { name: 'Hvilken aktivitet søker du om støtte i forbindelse med?' }),
        ).toBeFocused();
      });

      test('navigates to first component with validation error from summary in a large form', async ({ page }) => {
        await visitForm(page, '/fyllut/mellomlagringlarge?sub=digital');

        const createDraft = page.waitForResponse(
          (response) =>
            response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
        );
        await saveAndContinue(page);
        expect((await createDraft).status()).toBe(200);
        await expect(page.getByRole('heading', { level: 2, name: 'p 1' })).toBeVisible();

        await page.getByRole('checkbox', { name: 'Avkryssingsboks 1' }).check();
        await page.getByRole('textbox', { name: 'Tekstfelt 1a' }).fill('a');
        await page.getByRole('textbox', { name: 'Tekstfelt 1b' }).fill('b');
        await page.getByRole('textbox', { name: 'Tekstfelt 1c' }).fill('c');
        await page.getByRole('textbox', { name: 'Tekstfelt 1d' }).fill('d');
        await page.getByRole('textbox', { name: 'Tekstfelt 1e' }).fill('e');
        await page.getByRole('textbox', { name: 'Tekstfelt 1f' }).fill('f');
        await page.getByRole('textbox', { name: 'Tekstfelt 1g' }).fill('g');
        await page.getByRole('textbox', { name: 'Tekstfelt 1h' }).fill('h');
        await page.getByRole('textbox', { name: 'Tekstområde 1' }).fill('test');
        await page.getByRole('textbox', { name: 'Tall 1' }).fill('123');

        await saveAndContinue(page);
        await expect(page.getByRole('heading', { level: 2, name: 'p 2' })).toBeVisible();
        await page.getByRole('checkbox', { name: 'Avkryssingsboks 2' }).check();

        await openSummaryInStepper(page);
        await page.getByRole('button', { name: 'Fortsett utfylling' }).first().click();
        await expect(page.getByRole('textbox', { name: 'Tekstfelt 2a' })).toBeVisible();
        await expect(page.getByRole('textbox', { name: 'Tekstfelt 2a' })).toBeFocused();
      });
    });

    test.describe('When starting on the summary page', () => {
      test('redirects to start page if url does not contain innsendingsId', async ({ page }) => {
        skipUnlessBuilt();
        await visitForm(page, '/fyllut/mellomlagringmain/oppsummering?sub=digital&lang=nb-NO');
        await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      });

      test('retrieves mellomlagring and submits migrated attachments', async ({ page }) => {
        await visitForm(page, `/fyllut/mellomlagringmain?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`);
        await openSummaryInStepper(page);

        await expect(page.getByText(/^Sist lagret \d{2}\.\d{2}\.\d{4}/)).toBeVisible();
        await expect(page.getByText('Ønsker du å få gaven innpakket')).toBeVisible();

        const submitRequest = page.waitForRequest(
          (request) =>
            request.method() === 'POST' &&
            request.url().includes('/fyllut/api/send-inn/digital-application/') &&
            !request.url().includes('/attachments/'),
        );
        await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
        const { submission } = (await submitRequest).postDataJSON() as {
          submission: { data: Record<string, unknown>; attachments: unknown[] };
        };
        expectMainFormSubmission(submission);
        await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
      });

      test('retrieves mellomlagring once and still submits full data when retrieval is slow', async ({
        page,
        mockEndpoint,
      }) => {
        await mockEndpoint('innsending.getDraft', { delayMs: 400 });
        let fetchCount = 0;
        page.on('request', (request) => {
          if (request.method() === 'GET' && request.url().includes(`/fyllut/api/send-inn/soknad/${VALID_MAIN_ID}`)) {
            fetchCount += 1;
          }
        });

        await visitForm(page, `/fyllut/mellomlagringmain?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`);
        await openSummaryInStepper(page);
        await expectSummaryGroup(page, 'Gave', [{ label: 'Ønsker du å få gaven innpakket', value: 'Nei' }]);

        const submitResponse = page.waitForResponse(
          (response) =>
            response.request().method() === 'POST' &&
            response.url().includes('/fyllut/api/send-inn/digital-application/') &&
            !response.url().includes('/attachments/'),
        );
        await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
        const response = await submitResponse;
        expect(response.status()).toBe(200);
        const { submission } = response.request().postDataJSON() as {
          submission: { data: Record<string, unknown>; attachments: unknown[] };
        };
        expectMainFormSubmission(submission);
        await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
        expect(fetchCount).toBe(1);
      });

      test('navigates from summary to first panel with error after clearing required select', async ({ page }) => {
        const submitAttempts = await watchSubmitAttempts(page);
        await visitForm(
          page,
          `/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`,
        );

        await showAllSteps(page);
        await page.getByRole('link', { name: 'Levering' }).click();
        await expect(page.getByRole('heading', { level: 2, name: 'Levering' })).toBeVisible();

        await page.getByRole('combobox', { name: 'Hvordan ønsker du å motta pakken?' }).press('Backspace');
        await page.getByRole('link', { name: 'Oppsummering' }).click();
        await expectSummaryValidationToBlockSubmission(page, submitAttempts);

        await page.getByRole('button', { name: 'Fortsett utfylling' }).first().click();
        await expect(page).toHaveURL(/\/levering/);
        await expect(page.getByRole('combobox', { name: 'Hvordan ønsker du å motta pakken?' })).toBeFocused();
      });

      test('shows attachment step in stepper when vedleggsliste is empty', async ({ page }) => {
        await visitForm(
          page,
          `/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`,
        );
        await showAllSteps(page);
        await expect(page.getByRole('link', { name: 'Vedlegg' })).toBeVisible();
      });

      test('lets user edit submission data and validates newly revealed required fields', async ({ page }) => {
        const updates: string[] = [];
        page.on('request', (request) => {
          if (request.method() === 'PUT' && request.url().includes('/fyllut/api/send-inn/soknad')) {
            updates.push(request.url());
          }
        });

        await visitForm(
          page,
          `/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`,
        );
        await expect(page.getByText('Ønsker du å få gaven innpakket')).toBeVisible();
        await expect(page.getByText('Farge')).toHaveCount(0);
        await expect(page.getByText('Tekst på kortet')).toHaveCount(0);

        await editSummaryGroup(page, 'Gave');
        await page
          .getByRole('radiogroup', { name: 'Ønsker du å få gaven innpakket' })
          .getByRole('radio', { name: 'Ja' })
          .check();
        await expect(page.getByRole('radiogroup', { name: 'Farge' })).toBeVisible();

        await saveAndContinue(page);
        expect(updates).toEqual([]);

        await expect(page.getByRole('link', { name: 'Du må fylle ut: Farge' })).toBeVisible();
        await expect(page.getByRole('link', { name: 'Du må fylle ut: Tekst på kortet' })).toBeVisible();

        await page.getByRole('link', { name: 'Du må fylle ut: Farge' }).click();
        await expect(page.getByRole('radiogroup', { name: 'Farge' })).toBeFocused();
        await page.getByRole('radiogroup', { name: 'Farge' }).getByRole('radio', { name: 'Rød' }).check();

        await expect(page.getByRole('link', { name: 'Du må fylle ut: Farge' })).toHaveCount(0);
        await page.getByRole('link', { name: 'Du må fylle ut: Tekst på kortet' }).click();
        await expect(page.getByRole('textbox', { name: 'Tekst på kortet' })).toBeFocused();
        await page.getByRole('textbox', { name: 'Tekst på kortet' }).fill('Takk for hjelpen!');

        await openSummaryInStepper(page);
        await expect(page.getByText('Rød')).toBeVisible();
        await expect(page.getByText('Takk for hjelpen!')).toBeVisible();
      });

      test('shows an error when deleting mellomlagring from summary fails', async ({ page, mockEndpoint }) => {
        await mockEndpoint('innsending.deleteDigitalApplication', { status: 500 });
        await visitForm(
          page,
          `/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`,
        );

        const deleteResponse = page.waitForResponse(
          (response) =>
            response.request().method() === 'DELETE' &&
            response.url().includes(`/fyllut/api/send-inn/soknad/${VALID_MAIN_ID}`),
        );
        await cancelAndConfirmDialog(
          page,
          'Avbryt og slett',
          'Alle opplysningene du har fylt ut vil bli slettet.',
          'Nei, fortsett utfylling',
          'Ja, avbryt og slett utkast',
        );
        expect((await deleteResponse).status()).toBe(500);
        await expect(page.getByText(DELETE_DRAFT_ERROR)).toBeVisible();
      });

      test('shows an error when saving mellomlagring from summary fails', async ({ page, mockEndpoint }) => {
        await mockEndpoint('innsending.updateDraft', { status: 500 });
        await visitForm(
          page,
          `/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${UPDATE_ERROR_ID}&lang=nb-NO`,
        );

        const updateResponse = page.waitForResponse(
          (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
        );
        await cancelAndConfirmDialog(
          page,
          'Lagre utkast og fortsett senere',
          /10\.01\.2024/,
          'Nei, fortsett utfylling',
          'Ja, lagre og fortsett senere',
        );
        expect((await updateResponse).status()).toBe(500);
        await expect(page.getByText(SAVE_DRAFT_ERROR)).toBeVisible();
      });

      test('renders summary and submits after delayed draft load on direct summary visit', async ({ page }) => {
        let releaseDraft!: () => void;
        const gate = new Promise<void>((resolve) => {
          releaseDraft = resolve;
        });
        let intercepted = false;

        await page.route(`**/fyllut/api/send-inn/soknad/${VALID_MAIN_ID}`, async (route) => {
          intercepted = true;
          await gate;
          await route.continue();
        });

        await page.goto(`/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${VALID_MAIN_ID}&lang=nb-NO`);
        await expect.poll(() => intercepted).toBe(true);
        await expect(page.getByText('Ønsker du å få gaven innpakket')).toHaveCount(0);

        releaseDraft();
        await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
        await expectSummaryGroup(page, 'Gave', [{ label: 'Ønsker du å få gaven innpakket', value: 'Nei' }]);

        const submitResponse = page.waitForResponse(
          (response) =>
            response.request().method() === 'POST' &&
            response.url().includes('/fyllut/api/send-inn/digital-application/') &&
            !response.url().includes('/attachments/'),
        );
        await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
        const response = await submitResponse;
        expect(response.status()).toBe(200);
        const { submission } = response.request().postDataJSON() as {
          submission: { data: Record<string, unknown>; attachments: unknown[] };
        };
        expectMainFormSubmission(submission);
        await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
      });

      test('removes unused values from submission before submitting', async ({ page }) => {
        await visitForm(
          page,
          `/fyllut/mellomlagringmain/oppsummering?sub=digital&innsendingsId=${EXTRA_VALUES_ID}&lang=nb-NO`,
        );
        await expect(page.getByText('Ønsker du å få gaven innpakket')).toBeVisible();

        const submitRequest = page.waitForRequest(
          (request) =>
            request.method() === 'POST' &&
            request.url().includes('/fyllut/api/send-inn/digital-application/') &&
            !request.url().includes('/attachments/'),
        );
        await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
        const { submission } = (await submitRequest).postDataJSON() as {
          submission: { data: Record<string, unknown> };
        };
        expect(submission.data.slettetTekstfelt).toBeUndefined();
        expect(submission.data['container.slettetTekstFelt']).toBeUndefined();
        expect(submission.data.datagrid).toEqual([{ tekstfelt: 'Hoppeslott' }, { tekstfelt: 'Hund' }]);
        expect(submission.data.datagrid1).toBeUndefined();
        expect(submission.data.hvaSyntesDuOmFrokosten).toBeUndefined();
        await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
      });

      test('shows an info message and blocks submission when stored select value is no longer available', async ({
        page,
      }) => {
        const submitAttempts = await watchSubmitAttempts(page);
        await visitForm(
          page,
          `/fyllut/mellomlagringmainv2/oppsummering?sub=digital&innsendingsId=${MAIN_V2_DRAFT_ID}&lang=nb-NO`,
        );

        await expect(page.getByText(SUMMARY_VALIDATION_MESSAGE)).toBeVisible();
        await expectSummaryValidationToBlockSubmission(page, submitAttempts);
      });

      test.describe('Select components with values and url', () => {
        test('blocks submission when select submission data is incomplete', async ({ page }) => {
          const submitAttempts = await watchSubmitAttempts(page);
          await visitForm(
            page,
            `/fyllut/mellomlagringselect/oppsummering?sub=digital&innsendingsId=${SELECT_PARTIAL_ID}&lang=nb-NO`,
          );

          await expect(page.getByText('Velg instrument')).toBeVisible();
          await expect(page.getByText('Piano', { exact: true })).toBeVisible();
          await expect(page.getByText(SUMMARY_VALIDATION_MESSAGE)).toBeVisible();
          await expectSummaryValidationToBlockSubmission(page, submitAttempts);
        });

        test('blocks submission when form v2 no longer allows stored instrument value', async ({ page }) => {
          const submitAttempts = await watchSubmitAttempts(page);
          await visitForm(
            page,
            `/fyllut/mellomlagringselectv2/oppsummering?sub=digital&innsendingsId=${SELECT_INVALID_INSTRUMENT_ID}&lang=nb-NO`,
          );

          await expect(page.getByText('Piano', { exact: true })).toBeVisible();
          await expect(page.getByText('Italia')).toBeVisible();
          await expect(page.getByText('Euro (EUR)')).toBeVisible();
          await expect(page.getByText(SUMMARY_VALIDATION_MESSAGE)).toBeVisible();
          await expectSummaryValidationToBlockSubmission(page, submitAttempts);
        });

        test('allows submitting when select submission data is complete and valid', async ({ page }) => {
          await visitForm(
            page,
            `/fyllut/mellomlagringselect/oppsummering?sub=digital&innsendingsId=${SELECT_COMPLETE_ID}&lang=nb-NO`,
          );

          await expect(page.getByText('Piano', { exact: true })).toBeVisible();
          await expect(page.getByText('Italia')).toBeVisible();
          await expect(page.getByText('Euro (EUR)')).toBeVisible();
          await expect(page.getByText(SUMMARY_VALIDATION_MESSAGE)).toHaveCount(0);

          const submitRequest = page.waitForRequest(
            (request) =>
              request.method() === 'POST' &&
              request.url().includes('/fyllut/api/send-inn/digital-application/') &&
              !request.url().includes('/attachments/'),
          );
          await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
          const { submission } = (await submitRequest).postDataJSON() as {
            submission: { data: Record<string, unknown>; attachments: unknown[] };
          };
          expect(submission.data.velgInstrument).toEqual({ label: 'Piano', value: 'piano' });
          expect(submission.data.velgLand).toEqual({ label: 'Italia', value: 'IT' });
          expect(submission.data.velgValutaDuVilBetaleMed).toEqual({ label: 'Euro (EUR)', value: 'EUR' });
          expectSelectFormAttachments(submission.data);
          expect(submission.attachments).toEqual([]);
          await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
        });

        test('allows submitting even if submission data contains an invalid country', async ({ page }) => {
          await visitForm(
            page,
            `/fyllut/mellomlagringselect/oppsummering?sub=digital&innsendingsId=${SELECT_INVALID_COUNTRY_ID}&lang=nb-NO`,
          );

          await expect(page.getByText('Piano', { exact: true })).toBeVisible();
          await expect(page.getByText('Invalid country')).toBeVisible();
          await expect(page.getByText('Euro (EUR)')).toBeVisible();
          await expect(page.getByText(SUMMARY_VALIDATION_MESSAGE)).toHaveCount(0);

          const submitRequest = page.waitForRequest(
            (request) =>
              request.method() === 'POST' &&
              request.url().includes('/fyllut/api/send-inn/digital-application/') &&
              !request.url().includes('/attachments/'),
          );
          await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
          const { submission } = (await submitRequest).postDataJSON() as {
            submission: { data: Record<string, unknown>; attachments: unknown[] };
          };
          expect(submission.data.velgInstrument).toEqual({ label: 'Piano', value: 'piano' });
          expect(submission.data.velgLand).toEqual({ label: 'Invalid country', value: 'INVALID' });
          expect(submission.data.velgValutaDuVilBetaleMed).toEqual({ label: 'Euro (EUR)', value: 'EUR' });
          expectSelectFormAttachments(submission.data);
          expect(submission.attachments).toEqual([]);
          await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
        });
      });

      test.describe('Legacy draft resumption', () => {
        test('shows complete legacy draft without a validation warning', async ({ page }) => {
          await visitForm(
            page,
            `/fyllut/mellomlagringlegacy/oppsummering?sub=digital&innsendingsId=${LEGACY_COMPLETE_ID}&lang=nb-NO`,
          );

          await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
          await expect(page.getByText(SUMMARY_VALIDATION_MESSAGE)).toHaveCount(0);
          await expect(page.getByRole('button', { name: /Fortsett utfylling|Continue filling in/ })).toHaveCount(0);
        });

        test('blocks submission and focuses the missing required answer in an incomplete legacy draft', async ({
          page,
        }) => {
          const submitAttempts = await watchSubmitAttempts(page);
          await visitForm(
            page,
            `/fyllut/mellomlagringlegacy/oppsummering?sub=digital&innsendingsId=${LEGACY_INCOMPLETE_ID}&lang=nb-NO`,
          );

          await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
          await expect(page.getByText(SUMMARY_VALIDATION_MESSAGE)).toBeVisible();
          await expectSummaryValidationToBlockSubmission(page, submitAttempts);

          await page.getByRole('button', { name: 'Fortsett utfylling' }).first().click();
          await expect(page.getByRole('textbox', { name: 'Fornavn' })).toBeVisible();
          await expect(page.getByRole('textbox', { name: 'Fornavn' })).toBeFocused();
        });
      });
    });
  });
});
