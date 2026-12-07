import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { nextStep, saveAndContinue, skyraSurvey, uxSignalsEmbed, visitForm } from '../../helpers/form';
import { SKYRA_SURVEY_SLUG } from './form';

const TINY_FILE = { name: 'small-file.txt', mimeType: 'text/plain', buffer: Buffer.from('small file') };
const NO_LOGIN_FORM_PATH = 'receiptsurveysnologin';
const STUDY_ID = 'panel-playwright-receipt';

type UxSignalsProperties = {
  uxSignalsId?: string;
  uxSignalsSubmissionTypes?: string[];
};

const configureRuntime = async (page: Page, cluster = 'dev-gcp', isLoggedIn = true) => {
  await page.route('**/fyllut/api/config*', async (route) => {
    const response = await route.fetch();
    const body = (await response.json()) as Record<string, unknown>;
    body.NAIS_CLUSTER_NAME = cluster;
    body.isLoggedIn = isLoggedIn;
    await route.fulfill({ response, json: body });
  });
};

const configureStudy = async (page: Page, properties: UxSignalsProperties, formPath = 'receiptsurveysskyra') => {
  await page.route(
    (url) => url.pathname === `/fyllut/api/forms/${formPath}`,
    async (route) => {
      const headers = { ...route.request().headers() };
      delete headers['if-none-match'];
      delete headers['if-modified-since'];
      const response = await route.fetch({ headers });
      const body = (await response.json()) as { properties: Record<string, unknown> };
      Object.assign(body.properties, properties);
      await route.fulfill({
        response,
        headers: { ...response.headers(), 'cache-control': 'no-store' },
        json: body,
      });
    },
  );
};

const submitToReceipt = async (page: Page, formPath: string) => {
  const createDraft = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
  );
  await visitForm(page, `/fyllut/${formPath}?sub=digital`);
  expect((await createDraft).status()).toBe(200);

  await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
  await saveAndContinue(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
  await page.getByRole('textbox', { name: 'Tekstfelt' }).fill('Test');
  await saveAndContinue(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
  const submit = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/digital-application/'),
  );
  await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
  expect((await submit).status()).toBe(200);
  await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
};

const submitWithoutLoginToReceipt = async (page: Page) => {
  let createdDraft = false;
  page.on('request', (request) => {
    if (request.method() === 'POST' && request.url().includes('/fyllut/api/send-inn/soknad')) {
      createdDraft = true;
    }
  });

  await visitForm(page, `/fyllut/${NO_LOGIN_FORM_PATH}/legitimasjon?sub=digitalnologin`);
  await page.getByLabel('Norsk pass').check();

  const captcha = page.waitForResponse(
    (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/captcha'),
  );
  const uploadId = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes('/fyllut/api/send-inn/nologin-application/attachments/personal-id'),
  );
  const [fileChooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.getByRole('button', { name: 'Velg fil', exact: true }).click(),
  ]);
  await fileChooser.setFiles(TINY_FILE);
  expect((await captcha).status()).toBe(200);
  expect((await uploadId).status()).toBe(201);
  await nextStep(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Introduksjon' })).toBeVisible();
  await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
  await nextStep(page);

  await page.getByRole('radio', { name: 'Organisasjon', exact: true }).check();
  await nextStep(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Organisasjon' })).toBeVisible();
  await page
    .getByRole('textbox', { name: 'Organisasjonsnummeret til den virksomheten / underenheten du representerer' })
    .fill('889640782');
  await page.getByRole('textbox', { name: 'Virksomhetens navn' }).fill('Test organization');
  await nextStep(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
  await expect(uxSignalsEmbed(page)).toHaveCount(0);

  const submit = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' && response.url().endsWith('/fyllut/api/send-inn/nologin-application'),
  );
  await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
  expect((await submit).status()).toBe(200);
  await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
  expect(createdDraft).toBe(false);
};

test.describe('Surveys on receipt page', () => {
  test('renders Skyra survey when the form has a Skyra slug', async ({ page }) => {
    await submitToReceipt(page, 'receiptsurveysskyra');
    await expect(skyraSurvey(page)).toHaveCount(1);
    await expect(skyraSurvey(page)).toHaveAttribute('slug', SKYRA_SURVEY_SLUG);
  });

  test('does not render Skyra survey when the form has no Skyra slug', async ({ page }) => {
    await submitToReceipt(page, 'receiptsurveysskyranoslug');
    await expect(skyraSurvey(page)).toHaveCount(0);
  });

  test.describe('UX Signals on receipt page', () => {
    let embedRequests = 0;

    test.beforeEach(async ({ page }) => {
      embedRequests = 0;
      await page.route('https://widget.uxsignals.com/embed.js', (route) => {
        embedRequests += 1;
        return route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: '',
        });
      });
    });

    for (const cluster of ['dev-gcp', 'prod-gcp'] as const) {
      test(`loads the configured study in ${cluster === 'prod-gcp' ? 'live' : 'demo'} mode`, async ({ page }) => {
        await configureRuntime(page, cluster, true);
        await configureStudy(page, { uxSignalsId: STUDY_ID, uxSignalsSubmissionTypes: ['DIGITAL'] });

        await submitToReceipt(page, 'receiptsurveysskyra');

        await expect(uxSignalsEmbed(page)).toHaveCount(1);
        await expect(uxSignalsEmbed(page)).toHaveAttribute('data-uxsignals-embed', STUDY_ID);
        await expect(uxSignalsEmbed(page)).toHaveAttribute('data-uxsignals-mode', cluster === 'prod-gcp' ? '' : 'demo');
        await expect(skyraSurvey(page)).toHaveAttribute('slug', SKYRA_SURVEY_SLUG);
        await expect(page.getByRole('button', { name: 'Utskriftsvennlig versjon' })).toBeVisible();
        expect(embedRequests).toBe(1);
      });
    }

    const disabledStudies: Array<{ name: string; properties: UxSignalsProperties }> = [
      { name: 'no study ID', properties: { uxSignalsSubmissionTypes: ['DIGITAL'] } },
      { name: 'paper only', properties: { uxSignalsId: STUDY_ID, uxSignalsSubmissionTypes: ['PAPER'] } },
      { name: 'no submission types', properties: { uxSignalsId: STUDY_ID } },
    ];

    for (const { name, properties } of disabledStudies) {
      test(`does not load UX Signals for ${name}`, async ({ page }) => {
        await configureRuntime(page, 'dev-gcp', true);
        await configureStudy(page, properties);

        await submitToReceipt(page, 'receiptsurveysskyra');

        await expect(uxSignalsEmbed(page)).toHaveCount(0);
        expect(embedRequests).toBe(0);
      });
    }

    test.describe('Without login', () => {
      for (const cluster of ['dev-gcp', 'prod-gcp'] as const) {
        test(`loads the study after nologin submission in ${cluster === 'prod-gcp' ? 'live' : 'demo'} mode`, async ({
          page,
        }) => {
          await configureRuntime(page, cluster, false);
          await configureStudy(
            page,
            { uxSignalsId: STUDY_ID, uxSignalsSubmissionTypes: ['DIGITAL_NO_LOGIN'] },
            NO_LOGIN_FORM_PATH,
          );

          await submitWithoutLoginToReceipt(page);

          await expect(uxSignalsEmbed(page)).toHaveCount(1);
          await expect(uxSignalsEmbed(page)).toHaveAttribute('data-uxsignals-embed', STUDY_ID);
          await expect(uxSignalsEmbed(page)).toHaveAttribute(
            'data-uxsignals-mode',
            cluster === 'prod-gcp' ? '' : 'demo',
          );
          await expect(page.getByRole('button', { name: 'Utskriftsvennlig versjon' })).toBeVisible();
          expect(embedRequests).toBe(1);
        });
      }

      test('does not load a study enabled only for logged-in submissions', async ({ page }) => {
        await configureRuntime(page, 'dev-gcp', false);
        await configureStudy(
          page,
          { uxSignalsId: STUDY_ID, uxSignalsSubmissionTypes: ['DIGITAL'] },
          NO_LOGIN_FORM_PATH,
        );

        await submitWithoutLoginToReceipt(page);

        await expect(uxSignalsEmbed(page)).toHaveCount(0);
        expect(embedRequests).toBe(0);
      });
    });
  });
});
