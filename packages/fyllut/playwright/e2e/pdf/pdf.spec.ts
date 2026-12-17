import { expect, test, type Page } from '@test';
import { downloadApplication, nextStep, saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';
import {
  expectedAttachmentWithComment,
  expectedComponentsAllDigital,
  expectedComponentsAllPaper,
  expectedComponentsIdentityDigital,
  expectedComponentsIdentityNologin,
  expectedComponentsIdentityPaper,
  expectedConditionalAllDigital,
  expectedConditionalMinimalDigital,
  expectedConditionalPaper,
  expectedDefaultEmptySignature,
  expectedEscapedCharacters,
  expectedMultipleSignaturesEnglish,
  expectedOldDefaultSignature,
} from './expected';

const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const DOWNLOAD_ERROR = 'Det skjedde en feil ved nedlasting av søknaden. Vennligst prøv igjen.';

const confirmIntroAndStart = async (page: Page) => {
  await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
  await page.getByRole('button', { name: /^(Lagre og fortsett|Neste steg)$/ }).click();
};

const fillIdentityFnr = async (page: Page, fnr = '20905995783') => {
  await page
    .getByRole('radiogroup', { name: /Har du norsk fødselsnummer eller d-nummer/ })
    .getByRole('radio', { name: 'Ja', exact: true })
    .check();
  await page.getByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).fill(fnr);
};

const fillDefaultAttachments = async (page: Page) => {
  await page.getByRole('link', { name: /Vedlegg/ }).click();
  await expect(page.getByRole('heading', { name: 'Vedlegg', exact: true })).toBeVisible();
  await page
    .getByRole('radiogroup', { name: /^Vedlegg/ })
    .getByRole('radio', { name: /Jeg har levert denne dokumentasjonen tidligere/ })
    .check();
  await page
    .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
    .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
    .check();
};

const goToSummaryAndDownloadPaper = async (page: Page) => {
  await page.getByRole('link', { name: /Oppsummering|Summary/ }).click();
  await expect(page.getByRole('heading', { name: /Oppsummering|Summary/ })).toBeVisible();
  await page.getByRole('button', { name: /^(Instruksjoner for innsending|Instructions for submission)$/ }).click();
  await downloadApplication(page);
};

const goToSummaryAndSubmitDigital = async (page: Page) => {
  await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
  const submit = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application'),
  );
  await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
  expect((await submit).status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Kvittering' })).toBeVisible();
};

const selectComboboxOption = async (
  page: Page,
  combobox: ReturnType<Page['getByRole']>,
  query: string,
  optionName: string,
) => {
  await combobox.fill(query);
  await page.getByRole('listbox').getByRole('option', { name: optionName, exact: true }).click();
};

const fillAllComponentPages = async (page: Page, html5SelectOption: '0,50' | '-0,50') => {
  const date = '20.10.2025';

  await expect(page.getByRole('heading', { name: 'Standard felter', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: /Tekstfelt/ }).fill('Nav 1');
  await page.getByRole('textbox', { name: /Tekstområde/ }).fill('Nav 2');
  await page.getByRole('textbox', { name: /Tall/ }).fill('1');
  await page.getByRole('checkbox', { name: /Avkryssingsboks/ }).check();
  await page
    .getByRole('group', { name: /Flervalg/ })
    .getByRole('checkbox', { name: 'Ja', exact: true })
    .check();
  await selectComboboxOption(page, page.getByRole('combobox', { name: /Nedtrekksmeny \(navSelect\)/ }), 'Nei', 'Nei');
  await page.getByRole('combobox', { name: /Nedtrekksmeny \(select\)/ }).selectOption({ label: 'Ja' });
  await page
    .getByRole('combobox', { name: /Nedtrekksmeny \(select HTML5\)/ })
    .selectOption({ label: html5SelectOption });
  await page
    .getByRole('radiogroup', { name: /Radiopanel/ })
    .getByRole('radio', { name: 'Ja', exact: true })
    .check();

  await page.getByRole('link', { name: 'Person', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Person', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).fill('20905995783');
  await page.getByRole('textbox', { name: /Fornavn/ }).fill('Ola');
  await page.getByRole('textbox', { name: /Etternavn/ }).fill('Nordmann');
  await page.getByRole('textbox', { name: /C\/O/ }).fill('Annen person');
  await page
    .getByRole('textbox', { name: /Vegadresse/ })
    .nth(0)
    .fill('Fyrstikkalléen 1');
  await page
    .getByRole('textbox', { name: /Postnummer/ })
    .nth(0)
    .fill('0661');
  await page
    .getByRole('textbox', { name: /Poststed/ })
    .nth(0)
    .fill('Oslo');
  await page.getByRole('textbox', { name: /Gyldig fra/ }).fill(date);
  await page.getByRole('textbox', { name: /Gyldig til/ }).fill(date);
  await page
    .getByRole('textbox', { name: /Vegadresse/ })
    .nth(1)
    .fill('Fyrstikkalléen 2');
  await page
    .getByRole('textbox', { name: /Postnummer/ })
    .nth(1)
    .fill('0662');
  await page
    .getByRole('textbox', { name: /Poststed/ })
    .nth(1)
    .fill('Oslo2');
  await selectComboboxOption(page, page.getByRole('combobox', { name: /Velg land/ }), 'Norg', 'Norge');
  await page.getByRole('textbox', { name: /E-post/ }).fill('test@nav.no');
  await page.getByRole('textbox', { name: /Telefonnummer/ }).fill('21070000');
  await page.getByRole('textbox', { name: /Statsborgerskap/ }).fill('Norsk');

  await page.getByRole('link', { name: 'Penger og konto', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Penger og konto', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: /Beløp/ }).nth(0).fill('1000');
  await selectComboboxOption(
    page,
    page.getByRole('combobox', { name: /Velg valuta/ }).nth(0),
    'Norsk krone',
    'Norsk krone (NOK)',
  );
  await page.getByRole('textbox', { name: /Beløp/ }).nth(1).fill('2000');
  await page.getByRole('textbox', { name: /Kontonummer/ }).fill('76586005479');
  await page.getByRole('textbox', { name: /IBAN/ }).fill('NO8330001234567');
  await selectComboboxOption(
    page,
    page.getByRole('combobox', { name: /Velg valuta/ }).nth(1),
    'Svensk krone',
    'Svensk krone (SEK)',
  );

  await page.getByRole('link', { name: 'Bedrift / organisasjon', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bedrift / organisasjon', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: /Organisasjonsnummer/ }).fill('889640782');
  await page.getByRole('textbox', { name: /Arbeidsgiver/ }).fill('Nav');

  await page.getByRole('link', { name: 'Dato og tid', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Dato og tid', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: /Dato/ }).fill('01.01.2025');
  await page.getByRole('textbox', { name: /Klokkeslett/ }).fill('01:01');
  await page.getByRole('textbox', { name: /Månedsvelger/ }).fill('01.2025');
  await page.getByRole('textbox', { name: /År/ }).fill('2025');

  await page.getByRole('link', { name: 'Gruppering', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Gruppering', exact: true })).toBeVisible();
  await page.getByRole('textbox', { name: /Tekstfelt skjemagruppe 1/ }).fill('Skjema 1');
  await page.getByRole('textbox', { name: /Tekstfelt skjemagruppe 2/ }).fill('Skjema 2a');
  await page.getByRole('button', { name: 'Legg til', exact: true }).nth(0).click();
  await page
    .getByRole('textbox', { name: /Tekstfelt skjemagruppe 2/ })
    .nth(1)
    .fill('Skjema 2b');
  await page.getByRole('textbox', { name: /Tekstfelt repeterende data/ }).fill('Repeat 1');
  await page.getByRole('button', { name: 'Legg til', exact: true }).nth(1).click();
  await page.getByRole('button', { name: 'Legg til', exact: true }).nth(1).click();
  await page
    .getByRole('textbox', { name: /Tekstfelt repeterende data/ })
    .nth(1)
    .fill('Repeat 2');
  await page
    .getByRole('textbox', { name: /Tekstfelt repeterende data/ })
    .nth(2)
    .fill('Repeat 3');

  await page.getByRole('link', { name: 'Andre', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Andre', exact: true })).toBeVisible();
  await page.getByRole('checkbox', { name: /Jeg bekrefter/ }).check();
};

const preparePaperFailureFlow = async (page: Page) => {
  await visitForm(page, '/fyllut/pdfpaperdigital?sub=paper');
  await nextStep(page);
  await page.getByRole('textbox', { name: 'Tekstfelt', exact: true }).fill('asdf');
  await nextStep(page);
  await page
    .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
    .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
    .check();
  await nextStep(page);
  await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
};

test.describe('PDF', () => {
  test.describe('Conditional pages', () => {
    test('includes all visible conditional pages and conditional alert in digital PDF', async ({
      page,
      expectMockRequest,
    }) => {
      await visitForm(page, '/fyllut/pdfconditionalpage?sub=digital');
      await confirmIntroAndStart(page);

      await expect(page.getByRole('heading', { name: 'Page 1', exact: true })).toBeVisible();
      await page.getByRole('checkbox', { name: /Avkryssingsboks/ }).check();
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Page 2', exact: true })).toBeVisible();
      await page.getByRole('checkbox', { name: /Avkryssingsboks 1/ }).check();
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Page 3', exact: true })).toBeVisible();
      await page.getByRole('checkbox', { name: /Avkryssingsboks 2/ }).check();
      await page.getByRole('checkbox', { name: /Avkryssingsboks 3/ }).check();
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).status()).toBe(200);
      await expect(page.getByRole('heading', { name: 'Kvittering' })).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedConditionalAllDigital);
    });

    test('omits hidden conditional pages in digital PDF', async ({ page, expectMockRequest }) => {
      await visitForm(page, '/fyllut/pdfconditionalpage?sub=digital');
      await confirmIntroAndStart(page);

      await expect(page.getByRole('heading', { name: 'Page 1', exact: true })).toBeVisible();
      await saveAndContinue(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).status()).toBe(200);
      await expect(page.getByRole('heading', { name: 'Kvittering' })).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedConditionalMinimalDigital);
    });

    test('includes only visible conditional pages and paper signature in paper PDF', async ({
      page,
      expectMockRequest,
    }) => {
      await visitForm(page, '/fyllut/pdfconditionalpage?sub=paper');
      await confirmIntroAndStart(page);

      await expect(page.getByRole('heading', { name: 'Page 1', exact: true })).toBeVisible();
      await fillIdentityFnr(page, '08842748500');
      await page.getByRole('checkbox', { name: /Avkryssingsboks/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Page 2', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: /Tekstfelt/ }).fill('Nav 1');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await downloadApplication(page);
      await expectMockRequest('familiePdf.createPdf', expectedConditionalPaper);
    });
  });

  test.describe('Components', () => {
    test('generates paper PDF with only identity and default static PDF blocks', async ({
      page,
      expectMockRequest,
    }) => {
      await page.clock.setFixedTime(new Date('2025-10-20T12:00:00Z'));
      await visitForm(page, '/fyllut/pdfcomponents?sub=paper');
      await showAllSteps(page);
      await confirmIntroAndStart(page);

      await fillIdentityFnr(page);
      await nextStep(page);
      await fillDefaultAttachments(page);

      await goToSummaryAndDownloadPaper(page);
      await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedComponentsIdentityPaper);
    });

    test('generates paper PDF with all component values and versioned footer', async ({ page, expectMockRequest }) => {
      await page.clock.setFixedTime(new Date('2025-10-20T12:00:00Z'));
      await visitForm(page, '/fyllut/pdfcomponents?sub=paper');
      await showAllSteps(page);
      await confirmIntroAndStart(page);

      await fillIdentityFnr(page);
      await nextStep(page);
      await fillAllComponentPages(page, '0,50');
      await fillDefaultAttachments(page);

      await goToSummaryAndDownloadPaper(page);
      await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedComponentsAllPaper);
    });

    test('generates digital PDF with only prefilled identity and required activity', async ({
      page,
      expectMockRequest,
    }) => {
      await page.clock.setFixedTime(new Date('2025-10-20T12:00:00Z'));
      await visitForm(page, '/fyllut/pdfcomponents?sub=digital');
      await showAllSteps(page);
      await confirmIntroAndStart(page);

      await page.getByRole('link', { name: 'Andre', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Andre', exact: true })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /Hvilken aktivitet søker du om støtte i forbindelse med\?/ })
        .getByRole('radio', { name: 'Ingen relevant aktivitet registrert på meg' })
        .check();
      await fillDefaultAttachments(page);

      await goToSummaryAndSubmitDigital(page);
      await expectMockRequest('familiePdf.createPdf', expectedComponentsIdentityDigital);
    });

    test('generates digital PDF with all component values and no paper signatures', async ({
      page,
      expectMockRequest,
    }) => {
      await page.clock.setFixedTime(new Date('2025-10-20T12:00:00Z'));
      await visitForm(page, '/fyllut/pdfcomponents?sub=digital');
      await showAllSteps(page);
      await confirmIntroAndStart(page);
      await saveAndContinue(page);

      await fillAllComponentPages(page, '-0,50');
      await page
        .getByRole('radiogroup', { name: /Hvilken aktivitet søker du om støtte i forbindelse med\?/ })
        .getByRole('radio', { name: 'Ingen relevant aktivitet registrert på meg' })
        .check();
      await fillDefaultAttachments(page);

      await goToSummaryAndSubmitDigital(page);
      await expectMockRequest('familiePdf.createPdf', expectedComponentsAllDigital);
    });

    test('generates nologin PDF with ID type instead of paper signature fields', async ({
      page,
      expectMockRequest,
    }) => {
      await visitForm(page, '/fyllut/pdfcomponents/legitimasjon?sub=digitalnologin');
      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByRole('radio', { name: 'Norsk pass' })
        .check();

      const uploadId = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id'),
      );
      const [fileChooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        page.getByRole('button', { name: 'Velg fil', exact: true }).click(),
      ]);
      await fileChooser.setFiles({ name: 'id-billy-bruker.jpg', mimeType: 'image/jpeg', buffer: TINY_JPEG });
      expect((await uploadId).status()).toBe(201);
      await expect(
        page.getByRole('listitem').filter({
          hasText: 'id-billy-bruker.jpg',
          has: page.getByRole('button', { name: 'Slett filen' }),
        }),
      ).toBeVisible();

      await nextStep(page);
      await showAllSteps(page);
      await confirmIntroAndStart(page);
      await fillIdentityFnr(page);
      await nextStep(page);
      await fillDefaultAttachments(page);

      await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' && response.url().endsWith('/fyllut/api/send-inn/nologin-application'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).status()).toBe(200);
      await expect(page.getByRole('heading', { name: 'Kvittering' })).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedComponentsIdentityNologin);
    });
  });

  test.describe('Signatures', () => {
    test('uses default signature layout for a single empty signature entry', async ({ page, expectMockRequest }) => {
      const formResponse = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' && /\/fyllut\/api\/forms\/pdfpaperdigital(?:\?|$)/.test(response.url()),
      );
      await visitForm(page, '/fyllut/pdfpaperdigital?sub=paper');
      const formBody = (await (await formResponse).json()) as {
        properties?: { signatures?: Array<{ key: string; label: string; description: string }> };
      };
      expect(formBody.properties?.signatures).toEqual([
        { key: 'e037eeae-cf54-4ece-94df-b9bc963396f1', label: '', description: '' },
      ]);

      await showAllSteps(page);
      await nextStep(page);
      await page.getByRole('textbox', { name: 'Tekstfelt', exact: true }).fill('asdf');
      await nextStep(page);
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      await goToSummaryAndDownloadPaper(page);
      await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedDefaultEmptySignature);
    });

    test('falls back to default signature layout when signatures property is omitted', async ({
      page,
      expectMockRequest,
    }) => {
      const formResponse = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' && /\/fyllut\/api\/forms\/pdfpaper(?:\?|$)/.test(response.url()),
      );
      await visitForm(page, '/fyllut/pdfpaper?sub=paper');
      const formBody = (await (await formResponse).json()) as { properties?: { signatures?: unknown } };
      expect(formBody.properties?.signatures).toBeUndefined();

      await showAllSteps(page);
      await nextStep(page);
      await page.getByRole('textbox', { name: 'Tekstfelt', exact: true }).fill('asdf');
      await nextStep(page);
      await page
        .getByRole('radiogroup', { name: /Nav skjema test/ })
        .getByRole('radio', { name: 'Jeg ettersender dokumentasjonen senere' })
        .check();
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      await goToSummaryAndDownloadPaper(page);
      await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedOldDefaultSignature);
    });

    test('renders multiple signatures and footer in English', async ({ page, expectMockRequest }) => {
      await visitForm(page, '/fyllut/pdfcomponents?sub=paper&lang=en');
      await showAllSteps(page);

      await page.getByRole('checkbox', { name: /I confirm that I will answer as accurately as I can/ }).check();
      await nextStep(page);
      await page
        .getByRole('radiogroup', { name: /Do you have a Norwegian national identification number or d number\?/ })
        .getByRole('radio', { name: 'Yes', exact: true })
        .check();
      await page
        .getByRole('textbox', { name: /Norwegian national identification number or D number/ })
        .fill('20905995783');
      await nextStep(page);

      await page.getByRole('link', { name: /Attachments/ }).click();
      await page
        .getByRole('radiogroup', { name: /^Attachments/ })
        .getByRole('radio', { name: /I have provided this documentation previously/ })
        .check();
      await page
        .getByRole('radiogroup', { name: /Other documentation/ })
        .getByRole('radio', { name: 'No, I have no additional documentation to attach' })
        .check();
      await nextStep(page);

      await goToSummaryAndDownloadPaper(page);
      await expect(page.getByText(/The download is complete/)).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedMultipleSignaturesEnglish);
    });
  });

  test.describe('Attachments and escaping', () => {
    test('includes attachment comment in paper PDF', async ({ page, expectMockRequest }) => {
      await visitForm(page, '/fyllut/pdfcomponents?sub=paper');
      await showAllSteps(page);
      await confirmIntroAndStart(page);
      await fillIdentityFnr(page);
      await nextStep(page);

      await page.getByRole('link', { name: /Vedlegg/ }).click();
      await expect(page.getByRole('heading', { name: 'Vedlegg', exact: true })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: /^Vedlegg/ })
        .getByRole('radio', { name: 'Jeg legger det ved dette skjemaet' })
        .check();
      await page.getByRole('textbox', { name: /Mer info/ }).fill('Dette er en kommentar til vedlegget.');
      await page
        .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
        .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
        .check();
      await nextStep(page);

      await goToSummaryAndDownloadPaper(page);
      await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedAttachmentWithComment);
    });

    test('escapes tabs and vertical tabs in paper PDF values', async ({ page, expectMockRequest }) => {
      await visitForm(page, '/fyllut/pdfcomponents?sub=paper');
      await showAllSteps(page);
      await confirmIntroAndStart(page);
      await fillIdentityFnr(page);
      await nextStep(page);

      await page.getByRole('link', { name: 'Standard felter', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Standard felter', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: /Tekstfelt/ }).fill('Navn med\ttab');
      await page
        .getByRole('textbox', { name: /Tekstområde/ })
        .fill(
          'En del tekst\n\nsom viser utgifter\\\\text{ kr}\nnextline\tog en tab til slutt\nsom skal bli erstattet med to mellomrom.\u000bDette er vertical tab unicode som skal erstattes med newline,\u000bog denne skal også bli newline.',
        );
      await fillDefaultAttachments(page);

      await goToSummaryAndDownloadPaper(page);
      await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
      await expectMockRequest('familiePdf.createPdf', expectedEscapedCharacters);
    });
  });

  test.describe('Generation failures', () => {
    for (const { title, endpoint, status } of [
      {
        title: 'shows error message when application PDF generation fails',
        endpoint: 'familiePdf.createPdf' as const,
        status: 500,
      },
      {
        title: 'shows error message when cover page generation fails',
        endpoint: 'proxy.foersteside' as const,
        status: 503,
      },
      {
        title: 'shows error message when merging application and cover page fails',
        endpoint: 'innsending.mergeFiles' as const,
        status: 500,
      },
    ]) {
      test(title, async ({ page, mockEndpoint }) => {
        await mockEndpoint(endpoint, { status: 500 });
        await preparePaperFailureFlow(page);

        const download = page.waitForResponse(
          (response) =>
            response.request().method() === 'POST' &&
            response.url().includes('/fyllut/api/documents/cover-page-and-application'),
        );
        await page.getByRole('button', { name: 'Last ned skjema', exact: true }).click();
        expect((await download).status()).toBe(status);
        await expect(page.getByText(DOWNLOAD_ERROR, { exact: true })).toBeVisible();
      });
    }
  });
});
