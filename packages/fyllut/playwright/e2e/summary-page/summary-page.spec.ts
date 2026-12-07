import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import {
  attachmentUploadSection,
  expectSummaryGroup,
  fileInput,
  nextStep,
  saveAndContinue,
  showAllSteps,
  summaryGroup,
  visitForm,
} from '../../helpers/form';
import { UNFINISHED_SUMMARY_DRAFT_ID } from './mocks';

const TINY_JPEG = {
  name: 'id-billy-bruker.jpg',
  mimeType: 'image/jpeg',
  buffer: Buffer.from(
    '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
    'base64',
  ),
};

const SMALL_TEXT_FILE = {
  name: 'small-file.txt',
  mimeType: 'text/plain',
  buffer: Buffer.from('Small test file'),
};

const selectAkselCombobox = async (page: Page, combobox: Locator, searchText: string) => {
  await combobox.click();
  await combobox.fill(searchText);
  await combobox.press('ArrowDown');
  await combobox.press('Enter');
  await combobox.press('Escape');
};

test.describe('SummaryPage', () => {
  test.describe('Submission type digital', () => {
    const getUploadOnlyAttachment = (page: Page) => attachmentUploadSection(page, 'Vedlegg upload-only');

    test('downloads uploaded attachment from summary', async ({ page }) => {
      const createDraft = page.waitForResponse(
        (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
      );
      await visitForm(page, '/fyllut/summarypagedownload/visning?sub=digital');
      const createBody = (await (await createDraft).json()) as { shouldUploadAttachmentsInFyllut?: boolean };
      expect(createBody.shouldUploadAttachmentsInFyllut).toBe(true);

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();

      const upload = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\/[^/]+/.test(response.url()),
      );
      const uploadOnly = getUploadOnlyAttachment(page);
      await fileInput(uploadOnly).setInputFiles(SMALL_TEXT_FILE);
      expect((await upload).status()).toBe(201);
      await expect(uploadOnly.getByRole('link', { name: 'small-file.txt' })).toBeVisible();

      await saveAndContinue(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

      const summaryLink = page.getByRole('link', { name: 'small-file.txt' });
      await expect(summaryLink).not.toHaveAttribute('download');

      const download = page.waitForResponse(
        (response) =>
          response.request().method() === 'GET' &&
          /\/fyllut\/api\/send-inn\/digital-application\/[^/]+\/attachments\/[^/]+\/[^/]+/.test(response.url()),
      );
      await summaryLink.click();
      expect((await download).status()).toBe(200);
    });

    test('does not expose summary attachment download in digital no-login mode', async ({ page }) => {
      const downloadRequests: string[] = [];
      page.on('request', (request) => {
        if (
          request.method() === 'GET' &&
          /\/fyllut\/api\/send-inn\/nologin-application\/attachments\/[^/]+\/[^/]+/.test(request.url())
        ) {
          downloadRequests.push(request.url());
        }
      });

      await visitForm(page, '/fyllut/summarypagedownload/legitimasjon?sub=digitalnologin');
      await expect(page.getByRole('heading', { name: 'Legitimasjon' })).toBeVisible();
      await page
        .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
        .getByLabel('Norsk pass')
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
      await fileChooser.setFiles(TINY_JPEG);
      expect((await uploadId).status()).toBe(201);
      await expect(page.getByRole('button', { name: 'Slett filen' })).toBeVisible();

      await nextStep(page);
      await expect(page).not.toHaveURL(/\/legitimasjon/);

      await showAllSteps(page);
      await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();

      const upload = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/'),
      );
      await fileInput(getUploadOnlyAttachment(page)).setInputFiles(SMALL_TEXT_FILE);
      expect((await upload).status()).toBe(201);
      await expect(page.getByText('small-file.txt')).toBeVisible();

      await nextStep(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByText('small-file.txt')).toBeVisible();
      await expect(page.getByRole('link', { name: 'small-file.txt' })).toHaveCount(0);
      expect(downloadRequests).toHaveLength(0);
    });
  });

  test('does not submit before summary validation is finished', async ({ page }) => {
    let submitCalls = 0;
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().includes('/fyllut/api/send-inn/digital-application/')) {
        submitCalls += 1;
      }
    });

    await visitForm(
      page,
      `/fyllut/summarypagecomponents/oppsummering?sub=digital&innsendingsId=${UNFINISHED_SUMMARY_DRAFT_ID}`,
    );

    const errorSummary = page.getByTestId('error-summary');
    await expect(errorSummary).toHaveCount(0);

    const sendButton = page.getByRole('button', { name: 'Send til Nav' });
    await sendButton.click();

    await expect(errorSummary).toBeVisible();
    await expect(
      errorSummary.getByRole('heading', { name: 'For å gå videre må du rette opp følgende:' }),
    ).toBeFocused();
    expect(submitCalls).toBe(0);

    const editButtons = page.getByRole('button', { name: 'Fortsett utfylling' });
    await expect(editButtons).toHaveCount(2);
    await expect(editButtons.nth(0)).toHaveAttribute('data-variant', 'primary');
    await expect(editButtons.nth(1)).toHaveAttribute('data-variant', 'primary');
    await expect(sendButton).toHaveAttribute('data-variant', 'secondary');

    await sendButton.focus();
    await sendButton.click();
    await expect(
      errorSummary.getByRole('heading', { name: 'For å gå videre må du rette opp følgende:' }),
    ).toBeFocused();
    expect(submitCalls).toBe(0);
  });

  test('renders all component values in summary (nb)', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2025-10-20T12:00:00Z'));
    await visitForm(page, '/fyllut/summarypagecomponents?sub=paper');
    await showAllSteps(page);

    const date = '20.10.2025';

    await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
    await nextStep(page);
    await page
      .getByRole('radiogroup', { name: /Har du norsk fødselsnummer eller d-nummer/ })
      .getByRole('radio', { name: 'Ja' })
      .check();
    await page.getByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).fill('20905995783');
    await nextStep(page);

    await expect(page.getByRole('heading', { name: 'Standard felter' })).toBeVisible();
    await page.getByRole('textbox', { name: /Tekstfelt/ }).fill('Nav 1');
    await page.getByRole('textbox', { name: /Tekstområde/ }).fill('Nav 2');
    await page.getByRole('textbox', { name: /Tall/ }).fill('1');
    await page.getByRole('checkbox', { name: /Avkryssingsboks/ }).check();
    await page
      .getByRole('group', { name: /Flervalg/ })
      .getByRole('checkbox', { name: 'Ja' })
      .check();
    await page.getByRole('combobox', { name: /Nedtrekksmeny \(navSelect\)/ }).click();
    await page.getByRole('listbox').getByRole('option', { name: 'Nei', exact: true }).click();
    await page.getByRole('combobox', { name: /Nedtrekksmeny \(select\)/ }).selectOption('Ja');
    await page.getByRole('combobox', { name: /Nedtrekksmeny \(select HTML5\)/ }).selectOption('0,50');
    await page
      .getByRole('radiogroup', { name: /Radiopanel/ })
      .getByRole('radio', { name: 'Ja' })
      .check();

    await page.getByRole('link', { name: 'Person', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Person' })).toBeVisible();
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
    await selectAkselCombobox(page, page.getByRole('combobox', { name: /Velg land/ }), 'Norg');
    await page.getByRole('textbox', { name: /E-post/ }).fill('test@nav.no');
    await page.getByRole('textbox', { name: /Telefonnummer/ }).fill('21070000');
    await page.getByRole('textbox', { name: /Statsborgerskap/ }).fill('Norsk');

    await page.getByRole('link', { name: 'Penger og konto', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Penger og konto' })).toBeVisible();
    await page.getByRole('textbox', { name: /Beløp/ }).nth(0).fill('1000');
    await selectAkselCombobox(page, page.getByRole('combobox', { name: /Velg valuta/ }).nth(0), 'Norsk');
    await page.getByRole('textbox', { name: /Beløp/ }).nth(1).fill('2000');
    await page.getByRole('textbox', { name: /Kontonummer/ }).fill('76586005479');
    await page.getByRole('textbox', { name: /IBAN/ }).fill('NO8330001234567');
    await selectAkselCombobox(page, page.getByRole('combobox', { name: /Velg valuta/ }).nth(1), 'Svensk');

    await page.getByRole('link', { name: 'Bedrift / organisasjon', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Bedrift / organisasjon' })).toBeVisible();
    await page.getByRole('textbox', { name: /Organisasjonsnummer/ }).fill('889640782');
    await page.getByRole('textbox', { name: /Arbeidsgiver/ }).fill('Nav');

    await page.getByRole('link', { name: 'Dato og tid', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Dato og tid' })).toBeVisible();
    await page.getByRole('textbox', { name: /Dato/ }).fill('01.01.2025');
    await page.getByRole('textbox', { name: /Klokkeslett/ }).fill('01:01');
    await page.getByRole('textbox', { name: /Månedsvelger/ }).fill('01.2025');
    await page.getByRole('textbox', { name: /År/ }).fill('2025');

    await page.getByRole('link', { name: 'Gruppering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Gruppering' })).toBeVisible();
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
    await expect(page.getByRole('heading', { name: 'Andre' })).toBeVisible();
    await page.getByRole('checkbox', { name: /Jeg bekrefter/ }).check();

    await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: /Vedlegg/ })
      .getByRole('radio', { name: 'Jeg ettersender dokumentasjonen senere' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
      .check();

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();

    await expectSummaryGroup(page, 'Introduksjon', [
      { label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan', value: 'Ja' },
    ]);
    await expectSummaryGroup(page, 'Dine opplysninger', [
      { label: 'Fødselsnummer eller d-nummer', value: '209059 95783' },
    ]);

    await expectSummaryGroup(page, 'Standard felter', [
      { label: 'Tekstfelt', value: 'Nav 1' },
      { label: 'Tekstområde', value: 'Nav 2' },
      { label: 'Tall', value: '1' },
      { label: 'Avkryssingsboks', value: 'Ja' },
      { label: 'Flervalg', value: 'Ja' },
      { label: 'Nedtrekksmeny (navSelect)', value: 'Nei' },
      { label: 'Nedtrekksmeny (select)', value: 'Ja' },
      { label: 'Nedtrekksmeny (select HTML5)', value: '0,5' },
      { label: 'Radiopanel', value: 'Ja' },
    ]);
    const standardPanel = summaryGroup(page, 'Standard felter');
    await expect(standardPanel.getByText('Alert info')).toHaveCount(0);
    await expect(standardPanel.getByText('Alert suksess')).toBeVisible();
    await expect(standardPanel.getByText('Alert error')).toBeVisible();
    await expect(standardPanel.getByText('HTML Blokk')).toBeVisible();
    await expect(standardPanel.getByText('Les mer')).toHaveCount(0);

    await expectSummaryGroup(page, 'Person', [
      { label: 'Fødselsnummer eller d-nummer', value: '209059 95783' },
      { label: 'Fornavn', value: 'Ola' },
      { label: 'Etternavn', value: 'Nordmann' },
      { label: 'Adresse', value: 'c/o Annen person, Fyrstikkalléen 1, 0661 Oslo' },
      { label: 'Gyldig fra', value: date },
      { label: 'Gyldig til', value: date },
      { label: 'Vegadresse', value: 'Fyrstikkalléen 2' },
      { label: 'Postnummer', value: '0662' },
      { label: 'Poststed', value: 'Oslo2' },
      { label: 'Velg land', value: 'Norge' },
      { label: 'E-post', value: 'test@nav.no' },
      { label: 'Telefonnummer', value: '+47 21 07 00 00' },
      { label: 'Statsborgerskap', value: 'Norsk' },
    ]);

    await expectSummaryGroup(page, 'Penger og konto', [
      { label: 'Beløp', value: '1\u00a0000,00\u00a0NOK' },
      { label: 'Velg valuta', value: 'Norsk krone (NOK)' },
      { label: 'Beløp', value: '2\u00a0000' },
      { label: 'Kontonummer', value: '7658 60 05479' },
      { label: 'IBAN', value: 'NO83 3000 1234 567' },
      { label: 'Velg valuta', value: 'Svensk krone (SEK)' },
    ]);

    await expectSummaryGroup(page, 'Bedrift / organisasjon', [
      { label: 'Organisasjonsnummer', value: '889 640 782' },
      { label: 'Arbeidsgiver', value: 'Nav' },
    ]);

    await expectSummaryGroup(page, 'Dato og tid', [
      { label: 'Dato', value: '01.01.2025' },
      { label: 'Klokkeslett', value: '01:01' },
      { label: 'Månedsvelger', value: 'Januar 2025' },
      { label: 'År', value: '2025' },
    ]);

    const groupingPanel = summaryGroup(page, 'Gruppering');
    await expect(groupingPanel.getByRole('term').nth(0)).toContainText('Skjemagruppe 1');
    const group1Def = groupingPanel.getByRole('definition').nth(0);
    await expect(group1Def.getByRole('term').nth(0)).toContainText('Tekstfelt skjemagruppe 1');
    await expect(group1Def.getByRole('definition').nth(0)).toContainText('Skjema 1');
    await expect(group1Def.getByRole('term').nth(1)).toContainText('Skjemagruppe 2');
    const group2Def = group1Def.getByRole('definition').nth(1);
    await expect(group2Def.getByRole('term').nth(0)).toContainText('Tekstfelt skjemagruppe 2');
    await expect(group2Def.getByRole('definition').nth(0)).toContainText('Skjema 2a');
    await expect(group2Def.getByRole('term').nth(1)).toContainText('Tekstfelt skjemagruppe 2');
    await expect(group2Def.getByRole('definition').nth(1)).toContainText('Skjema 2b');

    await expect(groupingPanel.getByRole('term').nth(5)).toContainText('Repeterende data');
    const repeatDef = groupingPanel.getByRole('definition').nth(5);
    await expect(repeatDef.getByRole('term').nth(0)).toContainText('Tekstfelt repeterende data');
    await expect(repeatDef.getByRole('definition').nth(0)).toContainText('Repeat 1');
    await expect(repeatDef.getByRole('term').nth(1)).toContainText('Tekstfelt repeterende data');
    await expect(repeatDef.getByRole('definition').nth(1)).toContainText('Repeat 2');
    await expect(repeatDef.getByRole('term').nth(2)).toContainText('Tekstfelt repeterende data');
    await expect(repeatDef.getByRole('definition').nth(2)).toContainText('Repeat 3');

    await expectSummaryGroup(page, 'Andre', [
      { label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.', value: 'Ja' },
    ]);

    await expectSummaryGroup(page, 'Vedlegg', [
      { label: 'Vedlegg', value: 'Jeg ettersender dokumentasjonen senere' },
      { label: 'Annen dokumentasjon', value: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' },
    ]);
  });

  test('renders all component values in summary (en)', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2025-10-20T12:00:00Z'));
    await visitForm(page, '/fyllut/summarypagecomponents?sub=paper&lang=en');
    await showAllSteps(page);

    const date = '20.10.2025';

    await page.getByRole('checkbox', { name: /I confirm that I will answer as accurately as I can/ }).check();
    await nextStep(page);
    await page
      .getByRole('radiogroup', { name: /Do you have a Norwegian national identification number or d number/ })
      .getByRole('radio', { name: 'Yes' })
      .check();
    await page
      .getByRole('textbox', { name: /Norwegian national identification number or D number/ })
      .fill('20905995783');
    await nextStep(page);

    await expect(page.getByRole('heading', { name: 'Standard fields' })).toBeVisible();
    await page.getByRole('textbox', { name: /Text field/ }).fill('Nav 1');
    await page.getByRole('textbox', { name: /Text area/ }).fill('Nav 2');
    await page.getByRole('textbox', { name: /Number/ }).fill('1');
    await page.getByRole('checkbox', { name: /Checkbox/ }).check();
    await page
      .getByRole('group', { name: /Multiple choice/ })
      .getByRole('checkbox', { name: 'Yes' })
      .check();
    await page.getByRole('combobox', { name: /Dropdown \(navSelect\)/ }).click();
    await page.getByRole('listbox').getByRole('option', { name: 'No', exact: true }).click();
    await page.getByRole('combobox', { name: /Dropdown \(select\)/ }).selectOption('Yes');
    await page.getByRole('combobox', { name: /Dropdown \(select HTML5\)/ }).selectOption('0.50');
    await page
      .getByRole('radiogroup', { name: /Radio panel/ })
      .getByRole('radio', { name: 'Yes' })
      .check();

    await page.getByRole('link', { name: 'Person', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Person' })).toBeVisible();
    await page
      .getByRole('textbox', { name: /Norwegian national identification number or D number/ })
      .fill('20905995783');
    await page.getByRole('textbox', { name: /First name/ }).fill('Ola');
    await page.getByRole('textbox', { name: /Last name/ }).fill('Nordmann');
    await page.getByRole('textbox', { name: /C\/O/ }).fill('Other person');
    await page
      .getByRole('textbox', { name: /Street address/ })
      .nth(0)
      .fill('Fyrstikkalléen 1');
    await page
      .getByRole('textbox', { name: /Postal code/ })
      .nth(0)
      .fill('0661');
    await page.getByRole('textbox', { name: /City/ }).nth(0).fill('Oslo');
    await page.getByRole('textbox', { name: /Valid from/ }).fill(date);
    await page.getByRole('textbox', { name: /Valid to/ }).fill(date);
    await page
      .getByRole('textbox', { name: /Street address/ })
      .nth(1)
      .fill('Fyrstikkalléen 2');
    await page
      .getByRole('textbox', { name: /Postal code/ })
      .nth(1)
      .fill('0662');
    await page.getByRole('textbox', { name: /City/ }).nth(1).fill('Oslo2');
    await selectAkselCombobox(page, page.getByRole('combobox', { name: /Select country/ }), 'Norw');
    await page.getByRole('textbox', { name: /E-mail/ }).fill('test@nav.no');
    await page.getByRole('textbox', { name: /Telephone number/ }).fill('21070000');
    await page.getByRole('textbox', { name: /Citizenship/ }).fill('Norwegian');

    await page.getByRole('link', { name: 'Money and account', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Money and account' })).toBeVisible();
    await page
      .getByRole('textbox', { name: /Amount/ })
      .nth(0)
      .fill('1000');
    await selectAkselCombobox(page, page.getByRole('combobox', { name: /Select currency/ }).nth(0), 'Nor');
    await page
      .getByRole('textbox', { name: /Amount/ })
      .nth(1)
      .fill('2000');
    await page.getByRole('textbox', { name: /Account number/ }).fill('76586005479');
    await page.getByRole('textbox', { name: /IBAN/ }).fill('NO8330001234567');
    await selectAkselCombobox(page, page.getByRole('combobox', { name: /Select currency/ }).nth(1), 'Swe');

    await page.getByRole('link', { name: 'Company / organization', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Company / organization' })).toBeVisible();
    await page.getByRole('textbox', { name: /Organisation number/ }).fill('889640782');
    await page.getByRole('textbox', { name: /Employer/ }).fill('Nav');

    await page.getByRole('link', { name: 'Date and time', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Date and time' })).toBeVisible();
    await page.getByRole('textbox', { name: /Date/ }).fill('01.01.2025');
    await page.getByRole('textbox', { name: /Time/ }).fill('01:01');
    await page.getByRole('textbox', { name: /Month picker/ }).fill('01.2025');
    await page.getByRole('textbox', { name: /Year/ }).fill('2025');

    await page.getByRole('link', { name: 'Grouping', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Grouping' })).toBeVisible();
    await page.getByRole('textbox', { name: /Text field form group 1/ }).fill('Form 1');
    await page.getByRole('textbox', { name: /Text field form group 2/ }).fill('Form 2a');
    await page.getByRole('button', { name: 'Add', exact: true }).nth(0).click();
    await page
      .getByRole('textbox', { name: /Text field form group 2/ })
      .nth(1)
      .fill('Form 2b');
    await page.getByRole('textbox', { name: /Text field repeating data/ }).fill('Repeat 1');
    await page.getByRole('button', { name: 'Add', exact: true }).nth(1).click();
    await page.getByRole('button', { name: 'Add', exact: true }).nth(1).click();
    await page
      .getByRole('textbox', { name: /Text field repeating data/ })
      .nth(1)
      .fill('Repeat 2');
    await page
      .getByRole('textbox', { name: /Text field repeating data/ })
      .nth(2)
      .fill('Repeat 3');

    await page.getByRole('link', { name: 'Other', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Other' })).toBeVisible();
    await page.getByRole('checkbox', { name: /I confirm/ }).check();

    await page.getByRole('link', { name: 'Attachments', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Attachments' })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: /Attachments/ })
      .getByRole('radio', { name: 'I will forward the documentation later' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Other documentation/ })
      .getByRole('radio', { name: 'No, I have no additional documentation to attach' })
      .check();

    await page.getByRole('link', { name: 'Summary', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Summary' })).toBeVisible();

    await expectSummaryGroup(page, 'Introduction', [
      { label: 'I confirm that I will answer as accurately as I can', value: 'Yes' },
    ]);
    await expectSummaryGroup(page, 'Your personal information', [
      { label: 'Norwegian national identification number or D number', value: '209059 95783' },
    ]);

    await expectSummaryGroup(page, 'Standard fields', [
      { label: 'Text field', value: 'Nav 1' },
      { label: 'Text area', value: 'Nav 2' },
      { label: 'Number', value: '1' },
      { label: 'Checkbox', value: 'Yes' },
      { label: 'Multiple choice', value: 'Yes' },
      { label: 'Dropdown (navSelect)', value: 'No' },
      { label: 'Dropdown (select)', value: 'Yes' },
      { label: 'Dropdown (select HTML5)', value: '0,5' },
      { label: 'Radio panel', value: 'Yes' },
    ]);
    const standardPanel = summaryGroup(page, 'Standard fields');
    await expect(standardPanel.getByText('Alert info')).toHaveCount(0);
    await expect(standardPanel.getByText('Alert success')).toBeVisible();
    await expect(standardPanel.getByText('Alert error')).toBeVisible();
    await expect(standardPanel.getByText('HTML Block')).toBeVisible();
    await expect(standardPanel.getByText('Read more')).toHaveCount(0);

    await expectSummaryGroup(page, 'Person', [
      { label: 'Norwegian national identification number or D number', value: '209059 95783' },
      { label: 'First name', value: 'Ola' },
      { label: 'Last name', value: 'Nordmann' },
      { label: 'Address', value: 'c/o Other person, Fyrstikkalléen 1, 0661 Oslo' },
      { label: 'Valid from', value: date },
      { label: 'Valid to', value: date },
      { label: 'Street address', value: 'Fyrstikkalléen 2' },
      { label: 'Postal code', value: '0662' },
      { label: 'City', value: 'Oslo2' },
      { label: 'Select country', value: 'Norway' },
      { label: 'E-mail', value: 'test@nav.no' },
      { label: 'Telephone number', value: '+47 21 07 00 00' },
      { label: 'Citizenship', value: 'Norwegian' },
    ]);

    await expectSummaryGroup(page, 'Money and account', [
      { label: 'Amount', value: '1\u00a0000,00\u00a0NOK' },
      { label: 'Select currency', value: 'Norwegian krone (NOK)' },
      { label: 'Amount', value: '2\u00a0000' },
      { label: 'Account number', value: '7658 60 05479' },
      { label: 'IBAN', value: 'NO83 3000 1234 567' },
      { label: 'Select currency', value: 'Swedish krona (SEK)' },
    ]);

    await expectSummaryGroup(page, 'Company / organization', [
      { label: 'Organisation number', value: '889 640 782' },
      { label: 'Employer', value: 'Nav' },
    ]);

    await expectSummaryGroup(page, 'Date and time', [
      { label: 'Date', value: '01.01.2025' },
      { label: 'Time', value: '01:01' },
      { label: 'Month picker', value: 'January 2025' },
      { label: 'Year', value: '2025' },
    ]);

    const groupingPanel = summaryGroup(page, 'Grouping');
    await expect(groupingPanel.getByRole('term').nth(0)).toContainText('Form group 1');
    const group1Def = groupingPanel.getByRole('definition').nth(0);
    await expect(group1Def.getByRole('term').nth(0)).toContainText('Text field form group 1');
    await expect(group1Def.getByRole('definition').nth(0)).toContainText('Form 1');
    await expect(group1Def.getByRole('term').nth(1)).toContainText('Form group 2');
    const group2Def = group1Def.getByRole('definition').nth(1);
    await expect(group2Def.getByRole('term').nth(0)).toContainText('Text field form group 2');
    await expect(group2Def.getByRole('definition').nth(0)).toContainText('Form 2a');
    await expect(group2Def.getByRole('term').nth(1)).toContainText('Text field form group 2');
    await expect(group2Def.getByRole('definition').nth(1)).toContainText('Form 2b');

    await expect(groupingPanel.getByRole('term').nth(5)).toContainText('Repeating data');
    const repeatDef = groupingPanel.getByRole('definition').nth(5);
    await expect(repeatDef.getByRole('term').nth(0)).toContainText('Text field repeating data');
    await expect(repeatDef.getByRole('definition').nth(0)).toContainText('Repeat 1');
    await expect(repeatDef.getByRole('term').nth(1)).toContainText('Text field repeating data');
    await expect(repeatDef.getByRole('definition').nth(1)).toContainText('Repeat 2');
    await expect(repeatDef.getByRole('term').nth(2)).toContainText('Text field repeating data');
    await expect(repeatDef.getByRole('definition').nth(2)).toContainText('Repeat 3');

    const otherPanel = summaryGroup(page, 'Other');
    await expect(otherPanel.getByRole('term').nth(0)).toContainText(
      /I confirm that I will answer as (accurately|correctly) as I can\.?/,
    );
    await expect(otherPanel.getByRole('definition').nth(0)).toContainText('Yes');

    await expectSummaryGroup(page, 'Attachments', [
      { label: 'Attachments', value: 'I will forward the documentation later' },
      { label: 'Other documentation', value: 'No, I have no additional documentation to attach' },
    ]);
  });

  test('renders digital no-login attachment summary values', async ({ page }) => {
    await visitForm(page, '/fyllut/summarypagecomponents/legitimasjon?sub=digitalnologin');
    await page
      .getByRole('radiogroup', { name: 'Hvilken legitimasjon ønsker du å bruke?' })
      .getByLabel('Norsk pass')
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
    await fileChooser.setFiles(TINY_JPEG);
    expect((await uploadId).status()).toBe(201);
    await expect(page.getByRole('button', { name: 'Slett filen' })).toBeVisible();

    await nextStep(page);
    await showAllSteps(page);

    await page.getByRole('link', { name: 'Vedlegg', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Vedlegg' })).toBeVisible();
    await page
      .getByRole('radiogroup', { name: /Vedlegg/ })
      .getByRole('radio', { name: 'Jeg laster opp dette senere' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' })
      .check();

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();

    await expectSummaryGroup(page, 'Vedlegg', [
      { label: 'Vedlegg', value: 'Jeg laster opp dette senere' },
      { label: 'Annen dokumentasjon', value: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' },
    ]);
  });
});
