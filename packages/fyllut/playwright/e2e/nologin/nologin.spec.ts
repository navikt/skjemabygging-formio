import { expect, skipUnlessBuilt, test, type Locator, type Page } from '@test';
import { nextStep, showAllSteps, visitForm } from '../../helpers/form';
import {
  expectedPdfWithFnr,
  expectedPdfWithoutFnr,
  expectedPdfWithSignatureAndAttachments,
  expectedSubmissionWithFnr,
  expectedSubmissionWithMultipleOtherAttachments,
  expectedSubmissionWithoutFnr,
  expectedSubmissionWithoutHiddenAttachment,
  expectedSubmissionWithSignatureAndAttachments,
} from './expected';

const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const SERVICE_UNAVAILABLE_MESSAGE =
  'Det er ikke mulig å sende inn digitalt uten å logge inn nå. Velg innsending på papir.';

const textFile = (name: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from(`File content for ${name}`),
});

const uploadFile = async (
  page: Page,
  uploadButton: Locator,
  file: { name: string; mimeType: string; buffer: Buffer },
) => {
  const upload = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/'),
  );
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), uploadButton.click()]);
  await fileChooser.setFiles(file);
  expect((await upload).status()).toBe(201);
  await expect(page.getByText(file.name).first()).toBeVisible();
};

const uploadPassportId = async (page: Page) => {
  await page
    .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
    .getByRole('radio', { name: 'Norsk pass' })
    .check();
  await uploadFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }).first(), {
    name: 'id-billy-bruker.jpg',
    mimeType: 'image/jpeg',
    buffer: TINY_JPEG,
  });
};

const expectPageHeader = async (page: Page, pageTitle: string) => {
  await expect(page.getByRole('heading', { name: 'Uinnlogget søknad', level: 1 })).toBeVisible();
  await expect(page.getByRole('heading', { name: pageTitle, level: 2 })).toBeVisible();
};

const fillPersonalInfoWithFnr = async (page: Page) => {
  await page.getByRole('textbox', { name: 'Fornavn' }).fill('Ola');
  await page.getByRole('textbox', { name: 'Etternavn' }).fill('Nordmann');
  await page
    .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
    .getByRole('radio', { name: 'Ja' })
    .check();
  await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
};

const submitNoLogin = async (page: Page) => {
  const submit = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().endsWith('/fyllut/api/send-inn/nologin-application'),
  );
  await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
  return submit;
};

test.describe('Digital submission without user login', () => {
  test.describe('Submission of application', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/nologinsubmission');
      await page.getByRole('link', { name: 'Kan ikke logge inn' }).click();
      await expectPageHeader(page, 'Kan ikke logge inn');
      await page.getByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
      await expectPageHeader(page, 'Legitimasjon');

      await uploadPassportId(page);
      await nextStep(page);
      await expectPageHeader(page, 'Introduksjon');

      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await expectPageHeader(page, 'Veiledning');

      await nextStep(page);
      await expectPageHeader(page, 'Dine opplysninger');
      await fillPersonalInfoWithFnr(page);
      await nextStep(page);
      await expectPageHeader(page, 'Utdanning');

      await page
        .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
        .getByRole('radio', { name: 'Annet' })
        .check();
      await nextStep(page);
      await expectPageHeader(page, 'Vedlegg');
    });

    test('submits application successfully and renders nologin receipt', async ({ page, expectMockRequest }) => {
      const uploadButtons = page.getByRole('button', { name: 'Velg fil', exact: true });

      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();

      await page
        .getByRole('radiogroup', { name: /^Bekreftelse på utdanning/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await uploadFile(page, uploadButtons.first(), textFile('another-small-file.txt'));

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).fill('Vitnemål');
      await uploadFile(page, uploadButtons.last(), textFile('small-file.txt'));

      await page.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).last().fill('Egenerklæring');
      await uploadFile(page, uploadButtons.last(), textFile('small-file.txt'));

      await nextStep(page);
      await expectPageHeader(page, 'Oppsummering');

      expect((await submitNoLogin(page)).status()).toBe(200);
      await expectMockRequest('innsending.submitNologin', expectedSubmissionWithMultipleOtherAttachments);
      await expect(page).toHaveURL(/\/kvittering/);
      await expectPageHeader(page, 'Kvittering');
      await expect(page.getByRole('button', { name: 'Utskriftsvennlig versjon' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Gå til Min side' })).toHaveCount(0);
      const downloadButton = page.getByRole('button', { name: 'Last ned kopi' });
      await expect(downloadButton).toBeVisible();
      const [download] = await Promise.all([page.waitForEvent('download'), downloadButton.click()]);
      expect(download.suggestedFilename()).toBe('nologinsubmission-10102023.pdf');
      expect(await download.failure()).toBeNull();
      await expect(page.getByRole('button', { name: 'Vis alle steg' })).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Skjul alle steg' })).toHaveCount(0);

      const hasPdfInHistory = await page.evaluate(() => Boolean(window.history.state?.usr?.pdfBase64));
      expect(hasPdfInHistory).toBe(false);
    });

    test('prevents further editing when navigating back after submission', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();

      await page
        .getByRole('radiogroup', { name: /^Bekreftelse på utdanning/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await uploadFile(
        page,
        page.getByRole('button', { name: 'Velg fil', exact: true }).first(),
        textFile('another-small-file.txt'),
      );
      await nextStep(page);

      expect((await submitNoLogin(page)).status()).toBe(200);

      await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Last ned kopi' })).toBeVisible();
      await expect(page.getByText('Vi har mottatt følgende dokumenter')).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Uinnlogget søknad' })).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Norsk pass' })).toBeVisible();
      await expect(page.getByText('Dette må du ettersende:')).toBeVisible();
      await expect(page.getByRole('link', { name: 'nav.no/ettersende' })).toHaveAttribute(
        'href',
        'https://www.nav.no/ettersende',
      );
      await expect(page.getByRole('link', { name: 'nav.no/ettersende' })).toHaveAttribute('target', '_blank');

      await page.goBack();
      await expect(page.getByText('Søknaden er allerede sendt inn')).toBeVisible();
      await page.goForward();
      await expect(page.getByText('Søknaden er allerede sendt inn')).toBeVisible();
    });
  });

  test.describe('Your information', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/nologin001/legitimasjon?sub=digitalnologin');
      await uploadPassportId(page);
      await nextStep(page);
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
    });

    test('uses "your information" to identify user national identity number', async ({ page, expectMockRequest }) => {
      await fillPersonalInfoWithFnr(page);
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
        .getByRole('radio', { name: 'Videregående' })
        .check();
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      expect((await submitNoLogin(page)).status()).toBe(200);
      await expectMockRequest('familiePdf.createPdf', expectedPdfWithFnr);
      await expectMockRequest('innsending.submitNologin', expectedSubmissionWithFnr);
      await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
    });

    test('supports user without national identity number', async ({ page, expectMockRequest }) => {
      await page.getByRole('textbox', { name: 'Fornavn' }).fill('Ola');
      await page.getByRole('textbox', { name: 'Etternavn' }).fill('Nordmann');
      await page
        .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
        .getByRole('radio', { name: 'Nei' })
        .check();
      await page.getByRole('textbox', { name: /Fødselsdato/ }).fill('01.01.1980');
      await page.getByRole('radiogroup', { name: 'Bor du i Norge?' }).getByRole('radio', { name: 'Ja' }).check();
      await page
        .getByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' })
        .getByRole('radio', { name: 'Vegadresse' })
        .check();
      await page.getByRole('textbox', { name: 'Vegadresse' }).fill('Testveien 1C');
      await page.getByRole('textbox', { name: 'Postnummer' }).fill('1234');
      await page.getByRole('textbox', { name: 'Poststed' }).fill('Plassen');
      await page.getByRole('textbox', { name: /^Gyldig fra/ }).fill('18.02.2026');
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
        .getByRole('radio', { name: 'Videregående' })
        .check();
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      expect((await submitNoLogin(page)).status()).toBe(200);
      await expectMockRequest('familiePdf.createPdf', expectedPdfWithoutFnr);
      const submission = await expectMockRequest('innsending.submitNologin', expectedSubmissionWithoutFnr);
      expect(submission.body).not.toHaveProperty('bruker');
      await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
    });
  });

  test('clears uploaded id when navigating back from id upload page', async ({ page }) => {
    await visitForm(page, '/fyllut/nologinsubmission');
    await page.getByRole('link', { name: 'Kan ikke logge inn' }).click();
    await page.getByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Legitimasjon' })).toBeVisible();

    await uploadPassportId(page);
    await expect(page.getByRole('button', { name: 'Slett filen' })).toBeVisible();

    await page.goBack();
    await page.getByRole('link', { name: 'Kan ikke logge inn' }).click();
    await page.getByRole('link', { name: 'Send digitalt uten å logge inn' }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'Legitimasjon' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Slett filen' })).toHaveCount(0);

    await nextStep(page);
    await expect(
      page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByText('Du må fylle ut: Hvilken legitimasjon ønsker du å bruke?'),
    ).toBeVisible();
  });

  test('redirects to id upload page on direct visit to a later step', async ({ page }) => {
    skipUnlessBuilt();
    await visitForm(page, '/fyllut/nologinsubmission/utdanning?sub=digitalnologin');
    await expect(page).toHaveURL(/\/fyllut\/nologinsubmission\/legitimasjon\?sub=digitalnologin/);
    await expect(page.getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })).toBeVisible();
  });

  test.describe('Nologin service unavailable', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByRole('radio', { name: 'Norsk pass' })
        .check();
    });

    test('shows service unavailable error when id upload fails', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.uploadFile', 'temporarily-unavailable');
      const upload = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id'),
      );
      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page.getByRole('button', { name: 'Velg fil', exact: true }).click(),
      ]);
      await fileChooser.setFiles({ name: 'id-billy-bruker.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
      expect((await upload).status()).toBe(503);

      await expect(page.getByText(SERVICE_UNAVAILABLE_MESSAGE)).toBeVisible();
      await nextStep(page);
      await expect(
        page.getByRole('link', { name: 'Du må laste opp et gyldig identifikasjonsdokument før du kan fortsette.' }),
      ).toBeVisible();
    });

    test('shows service unavailable error when submission fails', async ({ page, mockEndpoint }) => {
      await mockEndpoint('innsending.submitNologin', 'temporarily-unavailable');
      await uploadFile(page, page.getByRole('button', { name: 'Velg fil', exact: true }).first(), {
        name: 'id-billy-bruker.jpg',
        mimeType: 'image/jpeg',
        buffer: TINY_JPEG,
      });
      await nextStep(page);
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Dine opplysninger' }).click();
      await fillPersonalInfoWithFnr(page);
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
        .getByRole('radio', { name: 'Videregående' })
        .check();
      await nextStep(page);

      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      expect((await submitNoLogin(page)).status()).toBe(503);
      await expect(page.getByText(SERVICE_UNAVAILABLE_MESSAGE)).toBeVisible();
    });
  });

  test.describe('Attachments', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      await uploadPassportId(page);
      await nextStep(page);
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await showAllSteps(page);
      await page.getByRole('link', { name: 'Vedlegg' }).click();
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
    });

    test('shows titles, value and deadline for attachments with no uploads on summary', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      const summaryGroup = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Vedlegg', exact: true }) });
      await expect(summaryGroup).toContainText('Vedlegg med masse greier');
      await expect(summaryGroup).toContainText('Jeg laster opp dette senere');
      await expect(summaryGroup).toContainText(
        'Hvis vi ikke har mottatt dette vedlegget innen 14 dager blir saken behandlet med de opplysningene som foreligger.',
      );
      await expect(summaryGroup).toContainText('Annen dokumentasjon');
      await expect(summaryGroup).toContainText('Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved');
      await expect(page.getByText('Bekreftelse på utdanning')).toHaveCount(0);
    });

    test('shows file names and titles for attachments with uploads on summary', async ({ page }) => {
      const uploadButtons = page.getByRole('button', { name: 'Velg fil', exact: true });

      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await uploadFile(page, uploadButtons.first(), {
        name: 'id-billy-bruker.jpg',
        mimeType: 'image/jpeg',
        buffer: TINY_JPEG,
      });

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).fill('Vitnemål');
      await uploadFile(page, uploadButtons.last(), textFile('small-file.txt'));

      await page.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).last().fill('Egenerklæring');
      await uploadFile(page, uploadButtons.last(), textFile('another-small-file.txt'));

      await nextStep(page);

      const summaryGroup = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Vedlegg', exact: true }) });
      for (const expected of [
        'Vedlegg med masse greier',
        'Annen dokumentasjon',
        'Vitnemål',
        'Egenerklæring',
        'id-billy-bruker.jpg',
        'small-file.txt',
        'another-small-file.txt',
      ]) {
        await expect(summaryGroup).toContainText(expected);
      }
      await expect(page.getByText('Jeg laster opp dette nå')).toHaveCount(0);
      await expect(
        page.getByText(
          'Hvis vi ikke har mottatt dette vedlegget innen 14 dager blir saken behandlet med de opplysningene som foreligger.',
        ),
      ).toHaveCount(0);
    });

    test('validates that all required attachment fields are filled', async ({ page }) => {
      await nextStep(page);
      await expect(page.getByRole('link', { name: 'Du må fylle ut: Vedlegg med masse greier' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Du må fylle ut: Annen dokumentasjon' })).toBeVisible();

      await page.getByRole('link', { name: 'Oppsummering' }).click();
      await expect(page.getByRole('heading', { name: 'VedleggOpplysninger mangler' })).toBeVisible();
      await page.getByRole('link', { name: 'Vedlegg' }).click();

      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'VedleggOpplysninger mangler' })).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 3, name: 'Vedlegg', exact: true })).toBeVisible();
    });

    test('validates that files are uploaded for default attachment', async ({ page }) => {
      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();

      await nextStep(page);
      await expect(page.getByRole('link', { name: 'Du må laste opp fil: Vedlegg med masse greier' })).toBeVisible();

      await page.getByRole('link', { name: 'Oppsummering' }).click();
      await expect(page.getByRole('heading', { name: 'VedleggOpplysninger mangler' })).toBeVisible();
      await page.getByRole('link', { name: 'Vedlegg' }).click();

      await uploadFile(
        page,
        page.getByRole('button', { name: 'Velg fil', exact: true }).first(),
        textFile('small-file.txt'),
      );
      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'VedleggOpplysninger mangler' })).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 3, name: 'Vedlegg', exact: true })).toBeVisible();
    });

    test('validates that files and titles are provided for other attachment', async ({ page }) => {
      const uploadButtons = page.getByRole('button', { name: 'Velg fil', exact: true });

      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg laster opp dette senere' })
        .check();
      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();

      await nextStep(page);
      await expect(page.getByRole('link', { name: 'Du må laste opp fil: Annen dokumentasjon' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Du må fylle ut: Gi vedlegget et beskrivende navn' })).toBeVisible();

      await page.getByRole('link', { name: 'Oppsummering' }).click();
      await expect(page.getByRole('heading', { name: 'VedleggOpplysninger mangler' })).toBeVisible();
      await page.getByRole('link', { name: 'Vedlegg' }).click();

      await nextStep(page);
      await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).fill('Vitnemål');
      await expect(page.getByRole('link', { name: 'Du må fylle ut: Gi vedlegget et beskrivende navn' })).toHaveCount(0);
      await expect(page.getByRole('link', { name: 'Du må laste opp fil: Annen dokumentasjon' })).toBeVisible();

      await uploadFile(page, uploadButtons.last(), textFile('small-file.txt'));
      await page.getByRole('button', { name: 'Legg til nytt vedlegg' }).click();
      await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).last().fill('Egenerklæring');
      await uploadFile(page, uploadButtons.last(), textFile('small-file.txt'));

      await nextStep(page);
      await expect(page.getByRole('heading', { name: 'VedleggOpplysninger mangler' })).toHaveCount(0);
      await expect(page.getByRole('heading', { level: 3, name: 'Vedlegg', exact: true })).toBeVisible();
    });
  });

  test.describe('Attachment in PDF', () => {
    test.beforeEach(async ({ page }) => {
      await visitForm(page, '/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      await uploadPassportId(page);
      await nextStep(page);
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Veiledning' })).toBeVisible();
      await nextStep(page);
      await fillPersonalInfoWithFnr(page);
      await nextStep(page);
      await page
        .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
        .getByRole('radio', { name: 'Annet' })
        .check();
      await nextStep(page);
    });

    test('includes signature and lists attachments in pdf and submits application', async ({
      page,
      expectMockRequest,
    }) => {
      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg har levert denne dokumentasjonen tidligere' })
        .check();
      await page.getByRole('textbox', { name: 'Tilleggsinfo 3' }).fill('Ble levert i fjor');

      await page
        .getByRole('radiogroup', { name: /^Bekreftelse på utdanning/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await uploadFile(
        page,
        page.getByRole('button', { name: 'Velg fil', exact: true }).first(),
        textFile('another-small-file.txt'),
      );

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      expect((await submitNoLogin(page)).status()).toBe(200);
      await expectMockRequest('familiePdf.createPdf', expectedPdfWithSignatureAndAttachments);
      await expectMockRequest('innsending.submitNologin', expectedSubmissionWithSignatureAndAttachments);
      await expect(page).toHaveURL(/\/kvittering/);
      await expect(page.getByRole('button', { name: 'Last ned kopi' })).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Uinnlogget søknad' })).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Norsk pass' })).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Bekreftelse på utdanning' })).toBeVisible();
      await expect(page.getByText('Dette må du ettersende:')).toHaveCount(0);
    });

    test('does not include file for attachment that was hidden by condition after upload', async ({
      page,
      expectMockRequest,
    }) => {
      await page
        .getByRole('radiogroup', { name: /^Vedlegg med masse greier/ })
        .getByRole('radio', { name: 'Jeg har levert denne dokumentasjonen tidligere' })
        .check();
      await page.getByRole('textbox', { name: 'Tilleggsinfo 3' }).fill('Ble levert i fjor');

      await page
        .getByRole('radiogroup', { name: /^Bekreftelse på utdanning/ })
        .getByRole('radio', { name: 'Jeg laster opp dette nå' })
        .check();
      await uploadFile(
        page,
        page.getByRole('button', { name: 'Velg fil', exact: true }).first(),
        textFile('another-small-file.txt'),
      );

      await page
        .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Utdanning' }).click();
      await page
        .getByRole('radiogroup', { name: 'Høyeste fullførte utdanning' })
        .getByRole('radio', { name: 'Grunnskole' })
        .check();
      await nextStep(page);

      await expect(page.getByText('Bekreftelse på utdanning')).toHaveCount(0);
      await nextStep(page);

      expect((await submitNoLogin(page)).status()).toBe(200);
      await expectMockRequest('innsending.submitNologin', expectedSubmissionWithoutHiddenAttachment);
      await expect(page).toHaveURL(/\/kvittering/);
      await expect(page.getByRole('button', { name: 'Last ned kopi' })).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Uinnlogget søknad' })).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Norsk pass' })).toBeVisible();
      await expect(page.getByRole('listitem').filter({ hasText: 'Bekreftelse på utdanning' })).toHaveCount(0);
      await expect(page.getByText('Dette må du ettersende:')).toHaveCount(0);
    });
  });

  test.describe('Session expired flow', () => {
    test('redirects user to session expired page after one hour', async ({ page }) => {
      await page.clock.install();
      await visitForm(page, '/fyllut/nologinsubmission/legitimasjon?sub=digitalnologin');
      await expect(page.getByRole('heading', { level: 2, name: 'Legitimasjon' })).toBeVisible();

      await uploadPassportId(page);
      await nextStep(page);

      await page.clock.fastForward(3660000);
      await expect(page.getByRole('heading', { name: 'Du må starte utfyllingen på nytt' })).toBeVisible();
      await page.getByRole('link', { name: 'Start på nytt' }).click();

      await expect(page).toHaveURL(/\/fyllut\/nologinsubmission$/);
      await expect(page.getByRole('link', { name: 'Send digitalt' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Kan ikke logge inn' })).toBeVisible();
    });
  });
});
