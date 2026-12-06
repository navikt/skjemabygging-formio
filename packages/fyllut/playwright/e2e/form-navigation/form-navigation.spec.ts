import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { nextStep, previousStep, saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';

const LABELS = {
  uploadNow: 'Jeg legger det ved dette skjemaet',
  sendLater: 'Jeg ettersender dokumentasjonen senere',
  uploadLater: 'Jeg laster opp dette senere',
  noAttachment: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved',
  errorSummaryHeading: 'For å gå videre må du rette opp følgende:',
};

// Minimal valid 1x1 JPEG for personal-id upload on the no-login flow.
const minimalJpeg = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const stubExternalNavRedirects = async (page: Page) => {
  await page.route(/^https:\/\/(?:[\w-]+\.)*nav\.no(?:\/.*)?$/, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: '<!doctype html><html><body>Redirected to nav.no</body></html>',
    }),
  );
};

const uploadViaButton = async (
  page: Page,
  button: Locator,
  file: { name: string; mimeType: string; buffer: Buffer },
) => {
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), button.click()]);
  await fileChooser.setFiles(file);
};

const waitForDraftCreate = (page: Page) =>
  page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
  );

const waitForDraftUpdate = (page: Page) =>
  page.waitForResponse(
    (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
  );

const waitForDigitalSubmit = (page: Page) =>
  page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application/'),
  );

const selectPaperAttachments = async (page: Page) => {
  await page
    .getByRole('radiogroup', { name: 'Nav skjema test' })
    .getByRole('radio', { name: LABELS.uploadNow })
    .check();
  await page
    .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
    .getByRole('radio', { name: LABELS.noAttachment })
    .check();
};

const fillNoLoginPersonalInformation = async (page: Page) => {
  await page
    .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
    .getByRole('radio', { name: 'Ja' })
    .check();
  await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
  await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
};

const fillPaperNoCoverPageToSummary = async (page: Page) => {
  await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
  await nextStep(page);
  await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('test');
  await nextStep(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
  await page
    .getByRole('radiogroup', { name: 'Vedlegg 1' })
    .getByRole('radio', { name: new RegExp(`${LABELS.uploadLater}|${LABELS.sendLater}`) })
    .check();
  await nextStep(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
};

const assertNoCoverPageSubmissionFlow = async (page: Page, formPath: string) => {
  await fillPaperNoCoverPageToSummary(page);
  await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/${formPath}/ingen-innsending`));
  await expect(page.getByRole('button', { name: 'Last ned skjema', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '2. Skriv ut og signér skjemaet' })).toHaveCount(0);
  await expect(page.getByRole('combobox', { name: 'Velg hvilken Nav-enhet som skal motta innsendingen' })).toHaveCount(
    0,
  );
};

test.describe('Form navigation', () => {
  test('displays form list header on /fyllut', async ({ page }) => {
    await page.goto('/fyllut');
    await expect(page.getByRole('heading', { name: 'Velg et skjema' })).toBeVisible();
  });

  test.describe('Type: Paper', () => {
    test('completes normal paper flow with attachment link, instructions headings, and PDF download', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/formnavigationpaper?sub=paper');
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await expect(page).toHaveURL(/\/fyllut\/formnavigationpaper\/dineOpplysninger\?sub=paper/);
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await expect(page).toHaveURL(/\/fyllut\/formnavigationpaper\/vedlegg\?sub=paper/);
      await selectPaperAttachments(page);
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page).toHaveURL(/\/fyllut\/formnavigationpaper\/oppsummering\?sub=paper/);
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();

      await expect(page.getByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' })).toBeVisible();
      await expect(page).toHaveURL(/\/fyllut\/formnavigationpaper\/send-i-posten\?sub=paper/);
      await expect(page.getByRole('heading', { name: '1. Last ned skjema' })).toBeVisible();
      await expect(page.getByRole('heading', { name: '2. Skriv ut og signér skjemaet' })).toBeVisible();
      await expect(page.getByRole('heading', { name: '3. Legg ved dette vedlegget' })).toBeVisible();
      await expect(page.getByRole('heading', { name: '4. Send utskrift og vedlegg til Nav i posten' })).toBeVisible();
      const attachmentLink = page.getByRole('link', { name: 'Nav skjema test' });
      await expect(attachmentLink).toHaveAttribute('href', '/fyllut/nav100754?sub=papernocoverpage');
      await expect(attachmentLink).toHaveAttribute('target', '_blank');
      await expect(page.getByText('(åpnes i ny fane)')).toBeVisible();

      const downloadPdf = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/documents/cover-page-and-application'),
      );
      await page.getByRole('button', { name: 'Last ned skjema', exact: true }).click();
      expect((await downloadPdf).status()).toBe(200);
    });

    test('handles invalid data on summary page and recovers via Fortsett utfylling', async ({ page }) => {
      await visitForm(page, '/fyllut/formnavigationpaper?sub=paper');
      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toHaveCount(0);
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg' })).toHaveCount(0);
      await page.getByRole('button', { name: 'Fortsett utfylling', exact: true }).nth(1).click();

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await selectPaperAttachments(page);
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Fortsett utfylling' })).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toHaveCount(0);
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();

      await expect(page.getByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' })).toBeVisible();
      const downloadPdf = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/documents/cover-page-and-application'),
      );
      await page.getByRole('button', { name: 'Last ned skjema', exact: true }).click();
      expect((await downloadPdf).status()).toBe(200);
    });

    test('steps backwards through all paper panels to intro', async ({ page }) => {
      await visitForm(page, '/fyllut/formnavigationpaper?sub=paper');
      await nextStep(page);
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      await nextStep(page);
      await selectPaperAttachments(page);
      await nextStep(page);
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();

      await expect(page.getByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg' })).toHaveCount(0);
    });

    test('handles cancel, continue, and finish modals and clears paper state after Avslutt', async ({ page }) => {
      await stubExternalNavRedirects(page);
      await visitForm(page, '/fyllut/formnavigationpaper?sub=paper');

      await page.getByRole('button', { name: 'Avbryt og slett', exact: true }).click();
      await page.getByRole('button', { name: 'Ja, avbryt og slett', exact: true }).click();
      await expect(page).toHaveURL(/nav\.no/);

      await page.goBack();
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      await nextStep(page);

      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      await page.getByRole('button', { name: 'Avbryt og slett', exact: true }).click();
      await page.getByRole('button', { name: 'Nei, fortsett utfylling', exact: true }).click();
      await nextStep(page);

      await selectPaperAttachments(page);
      await page.getByRole('button', { name: 'Avbryt og slett', exact: true }).click();
      await page.getByRole('button', { name: 'Nei, fortsett utfylling', exact: true }).click();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await page.getByRole('button', { name: 'Avbryt og slett', exact: true }).click();
      await page.getByRole('button', { name: 'Nei, fortsett utfylling', exact: true }).click();
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Du har ikke fylt ut all nødvendig informasjon' })).toHaveCount(0);

      await expect(page.getByRole('heading', { level: 2, name: 'Skjemaet er ikke sendt ennå' })).toBeVisible();
      await page.getByRole('button', { name: 'Avslutt', exact: true }).click();
      await page.getByRole('button', { name: 'Ja, avslutt', exact: true }).click();
      await expect(page).toHaveURL(/nav\.no/);

      await page.goBack();
      await page.goBack();
      await expect(page.getByRole('heading', { name: 'Du har ikke fylt ut all nødvendig informasjon' })).toBeVisible();
    });
  });

  test.describe('Type: Digital', () => {
    test('completes normal digital flow with attachments', async ({ page }) => {
      const createDraft = waitForDraftCreate(page);
      await visitForm(page, '/fyllut/formnavigationdigital?sub=digital');
      expect((await createDraft).status()).toBe(200);
      await expect(page).toHaveURL(/innsendingsId=/);

      let updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page.getByRole('radio', { name: LABELS.noAttachment }).check();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      const submit = waitForDigitalSubmit(page);
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).ok()).toBeTruthy();
      await expect(page.getByRole('heading', { name: 'Kvittering' })).toBeVisible();
    });

    test('handles invalid data on digital summary page and recovers via Fortsett utfylling', async ({ page }) => {
      const createDraft = waitForDraftCreate(page);
      await visitForm(page, '/fyllut/formnavigationdigital?sub=digital');
      expect((await createDraft).status()).toBe(200);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toHaveCount(0);

      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg' })).toHaveCount(0);
      await page.getByRole('button', { name: 'Fortsett utfylling', exact: true }).nth(1).click();

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      let updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page.getByRole('radio', { name: LABELS.noAttachment }).check();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Fortsett utfylling' })).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toHaveCount(0);

      const submit = waitForDigitalSubmit(page);
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).ok()).toBeTruthy();
      await expect(page.getByRole('heading', { name: 'Kvittering' })).toBeVisible();
    });

    test('steps backwards through digital panels to intro', async ({ page }) => {
      const createDraft = waitForDraftCreate(page);
      await visitForm(page, '/fyllut/formnavigationdigital?sub=digital');
      expect((await createDraft).status()).toBe(200);

      let updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await page.getByRole('radio', { name: LABELS.noAttachment }).check();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg' })).toHaveCount(0);
    });

    test('deletes digital draft on cancel confirmation and redirects to nav.no', async ({ page }) => {
      await stubExternalNavRedirects(page);
      const createDraft = waitForDraftCreate(page);
      await visitForm(page, '/fyllut/formnavigationdigital?sub=digital');
      expect((await createDraft).status()).toBe(200);

      await page.getByRole('button', { name: 'Avbryt og slett', exact: true }).click();
      await page.getByRole('button', { name: 'Nei, fortsett utfylling', exact: true }).click();
      let updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      await page.getByRole('button', { name: 'Avbryt og slett', exact: true }).click();
      await page.getByRole('button', { name: 'Nei, fortsett utfylling', exact: true }).click();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: LABELS.noAttachment })
        .check();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      const deleteDraft = page.waitForResponse(
        (response) =>
          response.request().method() === 'DELETE' && response.url().includes('/fyllut/api/send-inn/soknad/'),
      );
      await page.getByRole('button', { name: 'Avbryt og slett', exact: true }).click();
      await page.getByRole('button', { name: 'Ja, avbryt og slett utkast', exact: true }).click();
      expect((await deleteDraft).status()).toBe(200);
      await expect(page).toHaveURL(/nav\.no/);

      await page.goBack();
      await expect(page.getByRole('heading', { level: 1, name: 'Søknaden du leter etter finnes ikke' })).toBeVisible();
    });

    test('completes digital flow without attachment panel', async ({ page }) => {
      const createDraft = waitForDraftCreate(page);
      await visitForm(page, '/fyllut/formnavigationdigitalnoattachments?sub=digital');
      expect((await createDraft).status()).toBe(200);

      let updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      const submit = waitForDigitalSubmit(page);
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).ok()).toBeTruthy();
      await expect(page.getByRole('heading', { name: 'Kvittering' })).toBeVisible();
    });

    test('saves existing draft and redirects to nav.no on Lagre utkast og fortsett senere', async ({ page }) => {
      await stubExternalNavRedirects(page);
      const draftId = '75eedb4c-1253-44d8-9fde-3648f4bb1878';
      const loadDraft = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' && response.url().includes(`/fyllut/api/send-inn/soknad/${draftId}`),
      );
      await visitForm(page, `/fyllut/formnavigationdigital?sub=digital&innsendingsId=${draftId}`);
      expect((await loadDraft).status()).toBe(200);

      await page.getByRole('button', { name: 'Lagre utkast og fortsett senere', exact: true }).click();
      await page.getByRole('button', { name: 'Nei, fortsett utfylling', exact: true }).click();
      let updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('button', { name: 'Lagre utkast og fortsett senere', exact: true }).click();
      await page.getByRole('button', { name: 'Nei, fortsett utfylling', exact: true }).click();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: LABELS.noAttachment })
        .check();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      updateDraft = waitForDraftUpdate(page);
      await page.getByRole('button', { name: 'Lagre utkast og fortsett senere', exact: true }).click();
      await page.getByRole('button', { name: 'Ja, lagre og fortsett senere', exact: true }).click();
      expect((await updateDraft).status()).toBe(200);
      await expect(page).toHaveURL(/nav\.no/);
    });

    test('completes digital attachment upload flow and prints receipt', async ({ page }) => {
      const createDraft = waitForDraftCreate(page);
      await visitForm(page, '/fyllut/formnavigationattachments?sub=digital');
      expect((await createDraft).status()).toBe(200);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Lagre og fortsett', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg', exact: true })).toBeVisible();

      await page.getByRole('link', { name: 'Introduksjon', exact: true }).click();
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      let updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Diverse' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /^Radiopanel 1/ })
        .getByRole('radio', { name: 'Radiovalg 1' })
        .check();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /^Vedlegg 1/ })
        .getByRole('radio', { name: LABELS.uploadLater })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Vedlegg 2/ })
        .getByRole('radio', { name: LABELS.uploadLater })
        .check();
      const uploadResponse = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\/[^/]+/.test(response.url()),
      );
      await uploadViaButton(page, page.getByRole('button', { name: 'Velg fil', exact: true }), {
        name: 'test.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('attachment content'),
      });
      expect((await uploadResponse).status()).toBe(201);
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: LABELS.noAttachment })
        .check();
      updateDraft = waitForDraftUpdate(page);
      await saveAndContinue(page);
      expect((await updateDraft).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      const submit = waitForDigitalSubmit(page);
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).ok()).toBeTruthy();

      await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Gå til Min side' })).toBeVisible();

      await page.evaluate(() => {
        (window as unknown as { __printCalls: number }).__printCalls = 0;
        window.print = () => {
          (window as unknown as { __printCalls: number }).__printCalls += 1;
        };
      });
      await page.getByRole('button', { name: 'Utskriftsvennlig versjon', exact: true }).click();
      const printCalls = await page.evaluate(() => (window as unknown as { __printCalls: number }).__printCalls);
      expect(printCalls).toBe(1);
    });
  });

  test.describe('Type: Digital, no login', () => {
    const completePersonalIdStep = async (page: Page) => {
      let captchaCalls = 0;
      page.on('request', (request) => {
        if (request.method() === 'POST' && request.url().includes('/fyllut/api/captcha')) {
          captchaCalls += 1;
        }
      });

      await visitForm(page, '/fyllut/formnavigationdigitalnologin/legitimasjon?sub=digitalnologin');
      await expect(page.getByRole('heading', { level: 2, name: 'Legitimasjon' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByRole('radio', { name: 'Norsk pass' })
        .check();

      const createToken = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/captcha'),
      );
      const uploadId = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id'),
      );
      await uploadViaButton(page, page.getByRole('button', { name: 'Velg fil', exact: true }), {
        name: 'id-billy-bruker.jpg',
        mimeType: 'image/jpeg',
        buffer: minimalJpeg,
      });
      expect((await createToken).ok()).toBeTruthy();
      expect((await uploadId).status()).toBe(201);
      expect(captchaCalls).toBe(1);

      await nextStep(page);
      return () => captchaCalls;
    };

    test('completes normal no-login flow and reuses the single captcha token', async ({ page }) => {
      const getCaptchaCalls = await completePersonalIdStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await fillNoLoginPersonalInformation(page);
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page.getByRole('radio', { name: LABELS.noAttachment }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/nologin-application'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).ok()).toBeTruthy();
      expect(getCaptchaCalls()).toBe(1);
    });

    test('handles invalid data on no-login summary page and recovers via Fortsett utfylling', async ({ page }) => {
      await completePersonalIdStep(page);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toHaveCount(0);

      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg' })).toHaveCount(0);
      await page.getByRole('button', { name: 'Fortsett utfylling', exact: true }).nth(1).click();

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await fillNoLoginPersonalInformation(page);
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await page.getByRole('radio', { name: LABELS.noAttachment }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Fortsett utfylling' })).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 2, name: LABELS.errorSummaryHeading })).toHaveCount(0);

      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/nologin-application'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).ok()).toBeTruthy();
    });

    test('steps backwards through no-login panels back to Legitimasjon', async ({ page }) => {
      await completePersonalIdStep(page);

      await nextStep(page);
      await fillNoLoginPersonalInformation(page);
      await nextStep(page);
      await page.getByRole('radio', { name: LABELS.noAttachment }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await previousStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg' })).toHaveCount(0);

      await page.getByRole('button', { name: 'Opplasting av ID', exact: true }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Legitimasjon' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Forrige steg' })).toHaveCount(0);
    });
  });

  test.describe('Type: Paper, no cover page', () => {
    test('completes legacy empty submissionTypes flow and downloads application without enhetNummer', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/formnavigationnone');
      await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
      await selectPaperAttachments(page);
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();

      await expect(page.getByRole('heading', { level: 1, name: 'Submission Type: None' })).toBeVisible();
      await expect(page).toHaveURL(/\/fyllut\/formnavigationnone\/ingen-innsending/);
      await expect(page.getByText('Her er litt forklaring')).toBeVisible();
      await expect(page.getByRole('heading', { name: '2. Skriv ut og signér skjemaet' })).toHaveCount(0);
      await expect(
        page.getByRole('combobox', { name: 'Velg hvilken Nav-enhet som skal motta innsendingen' }),
      ).toHaveCount(0);

      const downloadPdf = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' && response.url().includes('/fyllut/api/documents/application'),
      );
      await page.getByRole('button', { name: 'Last ned skjema', exact: true }).click();
      const response = await downloadPdf;
      expect(response.status()).toBe(200);
      expect(response.request().postDataJSON()).not.toHaveProperty('enhetNummer');
      await expect(page.getByRole('button', { name: 'Forrige steg', exact: true })).toBeVisible();
    });

    test('supports PAPER_NO_COVER_PAGE with and without sub query param when it is the only submission type', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/formnavigationpapernocoverpage?sub=papernocoverpage');
      await expect(page).toHaveURL(/sub=papernocoverpage/);
      await assertNoCoverPageSubmissionFlow(page, 'formnavigationpapernocoverpage');

      await visitForm(page, '/fyllut/formnavigationpapernocoverpage');
      expect(new URL(page.url()).search).toBe('');
      await assertNoCoverPageSubmissionFlow(page, 'formnavigationpapernocoverpage');
    });

    test('supports PAPER and PAPER_NO_COVER_PAGE on the same form', async ({ page }) => {
      await visitForm(page, '/fyllut/formnavigationpapernocoverpagepaper?sub=paper');
      await expect(page).toHaveURL(/sub=paper/);
      await fillPaperNoCoverPageToSummary(page);
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page).toHaveURL(/\/formnavigationpapernocoverpagepaper\/send-i-posten/);
      await expect(page.getByRole('button', { name: 'Last ned skjema', exact: true })).toBeVisible();

      await visitForm(page, '/fyllut/formnavigationpapernocoverpagepaper?sub=papernocoverpage');
      await expect(page).toHaveURL(/sub=papernocoverpage/);
      await assertNoCoverPageSubmissionFlow(page, 'formnavigationpapernocoverpagepaper');
    });

    test('supports sub=papernocoverpage on a DIGITAL + PAPER_NO_COVER_PAGE form', async ({ page }) => {
      await visitForm(page, '/fyllut/formnavigationpapernocoverpagedigital?sub=papernocoverpage');
      await expect(page).toHaveURL(/sub=papernocoverpage/);
      await assertNoCoverPageSubmissionFlow(page, 'formnavigationpapernocoverpagedigital');
    });
  });

  test.describe('Browser navigation', () => {
    test('navigates between panels with browser back and forward buttons', async ({ page }) => {
      await visitForm(page, '/fyllut/formnavigationcypress101/veiledning?sub=paper');
      await expect(page.getByRole('heading', { name: 'Skjema for Cypress-testing' })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2, name: 'Veiledning' })).toBeVisible();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
      await expect(page.getByText('Har du norsk fødselsnummer eller D-nummer?')).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Velg måned' })).toBeVisible();

      await page.goBack();
      await expect(page.getByRole('heading', { level: 2, name: 'Veiledning' })).toBeVisible();

      await page.goForward();
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
    });
  });
});
