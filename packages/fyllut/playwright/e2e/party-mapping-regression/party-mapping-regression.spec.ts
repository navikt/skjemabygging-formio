import { expect, test, type Page } from '@test';
import { nextStep, saveAndContinue, visitForm } from '../../helpers/form';
import {
  expectedOrganizationSenderSubmission,
  expectedPersonSenderSubmission,
  expectedPrefillUnavailableSubmission,
} from './expected';

const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const startNoLoginSubmission = async (page: Page, formPath: string) => {
  await visitForm(page, `/fyllut/${formPath}/legitimasjon?sub=digitalnologin`);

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
  await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
  await nextStep(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
};

const submitNoLoginAndExpectReceipt = async (page: Page) => {
  const submit = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/nologin-application'),
  );
  await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
  expect((await submit).status()).toBe(200);
  await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();
};

test.describe('Party mapping regression', () => {
  test('submits a person sender and an identified concerned user', async ({ page, expectMockRequest }) => {
    await startNoLoginSubmission(page, 'partymappingregressionpersonsender');

    await page.getByRole('textbox', { name: 'Fornavn' }).fill('Ola');
    await page.getByRole('textbox', { name: 'Etternavn' }).fill('Nordmann');
    await page
      .getByRole('radiogroup', { name: 'Har du norsk fødselsnummer eller d-nummer?' })
      .getByRole('radio', { name: 'Ja' })
      .check();
    await page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' }).fill('08842748500');
    await nextStep(page);

    await page.getByRole('textbox', { name: 'Representantens fødselsnummer eller d-nummer' }).fill('22859597622');
    await page.getByRole('textbox', { name: 'Representantens fornavn' }).fill('Kari');
    await page.getByRole('textbox', { name: 'Representantens etternavn' }).fill('Sender');
    await nextStep(page);

    await submitNoLoginAndExpectReceipt(page);
    await expectMockRequest('innsending.submitNologin', expectedPersonSenderSubmission);
    await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();
  });

  test('submits an organization sender and an unidentified concerned user', async ({ page, expectMockRequest }) => {
    await startNoLoginSubmission(page, 'partymappingregressionorganizationsender');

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
    await page.getByRole('textbox', { name: 'Vegadresse' }).fill('Testveien 1');
    await page.getByRole('textbox', { name: 'Postnummer' }).fill('1234');
    await page.getByRole('textbox', { name: 'Poststed' }).fill('Plassen');
    await page.getByRole('textbox', { name: /^Gyldig fra/ }).fill('18.02.2026');
    await nextStep(page);

    await page
      .getByRole('textbox', {
        name: 'Organisasjonsnummeret til den virksomheten / underenheten du representerer',
      })
      .fill('889640782');
    await page.getByRole('textbox', { name: 'Virksomhetens navn' }).fill('Test organization');
    await nextStep(page);

    await submitNoLoginAndExpectReceipt(page);
    const submission = await expectMockRequest('innsending.submitNologin', expectedOrganizationSenderSubmission);
    expect(submission.body).not.toHaveProperty('bruker');
    await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();
  });

  test('submits the national identity number from the token as user when prefill data is unavailable', async ({
    page,
    mockEndpoint,
    expectMockRequest,
  }) => {
    await mockEndpoint('innsending.prefillData', { status: 500 });
    const prefill = page.waitForResponse(
      (response) =>
        response.request().method() === 'GET' && response.url().includes('/fyllut/api/send-inn/prefill-data'),
    );
    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );

    await visitForm(page, '/fyllut/partymappingregressionprefillunavailable?sub=digital');
    expect((await createDraft).status()).toBe(200);
    await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
    await page.getByRole('button', { name: /^(Start utfylling|Lagre og fortsett)$/ }).click();
    expect((await prefill).status()).toBe(200);

    await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Fødselsnummer eller d-nummer' })).toHaveValue('123456 78911');
    await expect(page.getByRole('textbox', { name: 'Fornavn' })).toHaveValue('');
    await expect(page.getByRole('textbox', { name: 'Fornavn' })).toHaveAttribute('readonly', '');
    await expect(page.getByRole('textbox', { name: 'Etternavn' })).toHaveValue('');
    await expect(page.getByRole('textbox', { name: 'Etternavn' })).toHaveAttribute('readonly', '');

    await saveAndContinue(page);
    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();

    const submit = page.waitForResponse(
      (response) =>
        response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application/'),
    );
    await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
    expect((await submit).status()).toBe(200);
    const submission = await expectMockRequest('innsending.submitDigital', expectedPrefillUnavailableSubmission);
    expect(submission.body).not.toHaveProperty('avsender');
    await expect(page.getByRole('heading', { name: /Kvittering/ })).toBeVisible();
  });
});
