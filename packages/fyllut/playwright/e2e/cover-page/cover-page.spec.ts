import { expect, test, type Page } from '@test';
import { downloadApplication, nextStep, visitForm } from '../../helpers/form';
import { expectedOrganizationCoverPage, expectedPersonCoverPage, expectedUnknownPersonCoverPage } from './expected';

const confirmIntroAndStart = async (page: Page) => {
  await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
  await page.getByRole('button', { name: /^(Start utfylling|Neste steg)$/ }).click();
};

const openDownloadInstructionsAndDownload = async (page: Page) => {
  await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
  await downloadApplication(page);
  await expect(page.getByText(/Nedlastingen er ferdig/)).toBeVisible();
};

test.describe('Cover page', () => {
  test('creates a cover page for an identified person', async ({ page, expectMockRequest }) => {
    await visitForm(page, '/fyllut/coverpageperson?sub=paper');
    await confirmIntroAndStart(page);

    await page
      .getByRole('radiogroup', { name: /Har du norsk fødselsnummer eller d-nummer/ })
      .getByRole('radio', { name: 'Ja', exact: true })
      .check();
    await page.getByRole('textbox', { name: /Fødselsnummer eller d-nummer/ }).fill('20905995783');
    await nextStep(page);

    await openDownloadInstructionsAndDownload(page);
    await expectMockRequest('proxy.foersteside', expectedPersonCoverPage, { strict: true });
  });

  test('creates a cover page with an organization number as bruker', async ({ page, expectMockRequest }) => {
    await visitForm(page, '/fyllut/coverpageorganizationnumber?sub=paper');
    await confirmIntroAndStart(page);

    await page.getByRole('textbox', { name: 'Organisasjonsnummer', exact: true }).fill('889640782');
    await nextStep(page);

    await openDownloadInstructionsAndDownload(page);
    await expectMockRequest('proxy.foersteside', expectedOrganizationCoverPage, { strict: true });
  });

  test('creates a cover page with name and address for an unknown person', async ({ page, expectMockRequest }) => {
    await page.clock.setFixedTime(new Date('2026-02-18T12:00:00Z'));
    await visitForm(page, '/fyllut/coverpageunknownperson?sub=paper');
    await confirmIntroAndStart(page);

    await page
      .getByRole('radiogroup', { name: /Har du norsk fødselsnummer eller d-nummer/ })
      .getByRole('radio', { name: 'Nei', exact: true })
      .check();
    await page.getByRole('textbox', { name: 'Fornavn', exact: true }).fill('Ola');
    await page.getByRole('textbox', { name: 'Etternavn', exact: true }).fill('Nordmann');
    await page.getByRole('textbox', { name: /Fødselsdato/ }).fill('01.01.1980');
    await page
      .getByRole('radiogroup', { name: 'Bor du i Norge?' })
      .getByRole('radio', { name: 'Ja', exact: true })
      .check();
    await page
      .getByRole('radiogroup', { name: 'Er kontaktadressen en vegadresse eller postboksadresse?' })
      .getByRole('radio', { name: 'Vegadresse', exact: true })
      .check();
    await page.getByRole('textbox', { name: 'Vegadresse', exact: true }).fill('Testveien 1');
    await page.getByRole('textbox', { name: 'Postnummer', exact: true }).fill('1234');
    await page.getByRole('textbox', { name: 'Poststed', exact: true }).fill('Plassen');
    await page.getByRole('textbox', { name: /^Gyldig fra/ }).fill('18.02.2026');
    await nextStep(page);

    await openDownloadInstructionsAndDownload(page);
    await expectMockRequest('proxy.foersteside', expectedUnknownPersonCoverPage, { strict: true });
  });
});
