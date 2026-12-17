import { expect, type Page, skipUnlessBuilt, test } from '@test';
import { expectPdf } from '../../helpers/download';
import {
  attachmentGroup,
  chooseUnit,
  expectSelectedUnit,
  nextStep,
  previousStep,
  unitSelect,
} from '../../helpers/form';
import { selectDecoratorLanguage } from '../../helpers/language';
import { expectedDescriptionCoverPage, expectedUnitCoverPage } from './expected';

type MockEndpoint = Parameters<Parameters<typeof test>[2]>[0]['mockEndpoint'];

const goToPaperSubmission = async (page: Page) => {
  await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Dokumentene er ikke sendt ennå' })).toBeFocused();
};
const downloadButton = (page: Page) =>
  page.getByRole('button', { name: /^(Last ned førsteside|Download cover page)$/ });

const reachPaperSubmission = async (page: Page, mockEndpoint: MockEndpoint) => {
  await mockEndpoint('formsApi.form', 'forced-unit');
  await page.goto('/sendinn/download?filter=N1');
  await chooseUnit(unitSelect(page), 'Nav Alpha');
  await nextStep(page);
  await page.getByRole('checkbox').check();
  await nextStep(page);
  await goToPaperSubmission(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Dokumentene er ikke sendt ennå' })).toBeFocused();
};

// Holds the cover-page response until finish(), so the test can move focus while the download is pending.
const startPendingDownload = async (page: Page) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requests = 0;
  await page.route('**/sendinn/api/cover-page', async (route) => {
    requests += 1;
    const response = await route.fetch();
    await held;
    await route.fulfill({ response });
  });
  const download = page.waitForEvent('download');
  await downloadButton(page).focus();
  await expect(downloadButton(page)).toBeFocused();
  await downloadButton(page).click();
  await expect(downloadButton(page)).toBeDisabled();
  await expect(page.getByRole('status')).toHaveText('Lager førstesiden. Vent litt.');
  await expect(page).toHaveURL((url) => url.pathname === '/sendinn/download/send-i-posten');
  return {
    finish: async () => {
      release();
      await expectPdf(await download, 'download');
      await expect(downloadButton(page)).toBeEnabled();
      expect(requests).toBe(1);
    },
  };
};

test.describe('Paper cover-page download', () => {
  test.beforeEach(skipUnlessBuilt);

  test('downloads actual PDF bytes using loaded language, normalized filter and canonical answers', async ({
    page,
    mockEndpoint,
    expectMockRequest,
  }) => {
    await mockEndpoint('formsApi.form', 'forced-unit');
    await page.goto('/sendinn/download?lang=en&filter=%20N1,%20&filter=N1&sub=digital');
    await chooseUnit(page.getByRole('combobox'), 'Nav Alpha');
    await nextStep(page);
    await page.getByRole('checkbox').check();
    await nextStep(page);
    await page.getByRole('button', { name: 'Instructions for submission', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'The documents have not been sent yet' })).toBeFocused();
    await expect(page.getByRole('heading', { level: 3, name: '3. Attach the following document' })).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveText(['Evidence document (en)']);
    await expect(
      page.getByText('Put the documents in an envelope and post it to the address on the cover page.'),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: /Upload|Send to Nav/ })).toHaveCount(0);
    const responsePromise = page.waitForResponse('**/sendinn/api/cover-page');
    const downloadPromise = page.waitForEvent('download');
    await downloadButton(page).click();
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toBe('no-store');
    expect(response.headers()['content-type']).toContain('application/json');
    const body = response.request().postDataJSON();
    expect(Object.keys(body).sort()).toEqual(['attachmentFilter', 'formPath', 'language', 'revision', 'submission']);
    expect(body).toMatchObject({
      formPath: 'download',
      revision: 3,
      language: 'en',
      attachmentFilter: ['N1', 'N1'],
      submission: {
        data: {
          navUnit: '0101',
          sendinnAttachment1: {
            evidence: {
              navId: 'evidence-id',
              value: 'leggerVedNaa',
              files: [],
            },
          },
        },
      },
    });
    expect(body.submission.data).not.toHaveProperty('sendinnAttachment2');
    expect(body.submission.data).not.toHaveProperty('userType');
    await expectPdf(await downloadPromise, 'download');
    await expectMockRequest('proxy.foersteside', expectedUnitCoverPage, { strict: true });
    await expect(page.getByText('The download is complete.')).toBeVisible();
    await expect(page).toHaveURL(
      (url) => url.searchParams.get('lang') === 'en' && url.searchParams.get('sub') === 'digital',
    );
  });

  test('sends an other-document description verbatim and excludes an available unselected document', async ({
    page,
    mockEndpoint,
    expectMockRequest,
  }) => {
    await mockEndpoint('formsApi.form', 'hidden-user-type');
    await page.goto('/sendinn/download');
    await page
      .getByRole('group', { name: /Other document/ })
      .getByRole('checkbox')
      .check();
    await page.getByRole('textbox').fill('Additional evidence');
    await nextStep(page);
    await goToPaperSubmission(page);
    await expect(page.getByRole('heading', { level: 3, name: '3. Legg ved dette vedlegget' })).toBeVisible();
    await expect(page.getByRole('listitem')).toHaveText(['Additional evidence']);
    const download = page.waitForEvent('download');
    await downloadButton(page).click();
    await expectPdf(await download, 'download');
    await expectMockRequest('proxy.foersteside', expectedDescriptionCoverPage, { strict: true });
    await previousStep(page);
    await previousStep(page);
    await expect(page.getByRole('textbox')).toHaveValue('Additional evidence');
    await expect(page.getByRole('group', { name: /Evidence document/ }).getByRole('checkbox')).not.toBeChecked();
  });

  test('recovers from a real generator 503, retaining navigation, language, filter and latest answers', async ({
    page,
    mockEndpoint,
  }) => {
    await reachPaperSubmission(page, mockEndpoint);
    await mockEndpoint('proxy.foersteside', { status: 500 });
    const failure = page.waitForResponse('**/sendinn/api/cover-page');
    await downloadButton(page).click();
    const failedResponse = await failure;
    expect(failedResponse.status()).toBe(503);
    const error = await failedResponse.json();
    expect(error.correlationId).toBeTruthy();
    const alert = page.getByRole('alert');
    await expect(alert).toContainText('Vi kunne ikke laste ned førstesiden. Prøv igjen.');
    await expect(alert).toContainText(error.correlationId);
    await expect(alert).toBeFocused();
    await expect(downloadButton(page)).toBeEnabled();
    await previousStep(page);
    await previousStep(page);
    await expect(page.getByRole('checkbox')).toBeChecked();
    await previousStep(page);
    await expectSelectedUnit(unitSelect(page), 'Nav Alpha');
    await chooseUnit(unitSelect(page), 'Nav Beta');
    await nextStep(page);
    await nextStep(page);
    await goToPaperSubmission(page);
    await selectDecoratorLanguage(page, 'en');
    await expect(downloadButton(page)).toHaveText('Download cover page');
    await mockEndpoint('proxy.foersteside', 'default');
    const success = page.waitForResponse('**/sendinn/api/cover-page');
    const download = page.waitForEvent('download');
    await downloadButton(page).click();
    const response = await success;
    expect(response.status()).toBe(200);
    expect(response.request().postDataJSON()).toMatchObject({
      language: 'en',
      attachmentFilter: ['N1'],
      submission: { data: { navUnit: '0202' } },
    });
    await expectPdf(await download, 'download');
    await page.goBack();
    await expect(page).toHaveURL((url) => url.searchParams.get('lang') !== 'en');
    await page.goForward();
    await expect(downloadButton(page)).toHaveText('Download cover page');
    await expect(page).toHaveURL(
      (url) => url.searchParams.get('lang') === 'en' && url.searchParams.get('filter') === 'N1',
    );
  });

  test('requires a selection with the loaded language fallback and empty normalized filter before downloading a later document', async ({
    page,
    mockEndpoint,
    expectMockRequest,
  }) => {
    await mockEndpoint('formsApi.form', 'hidden-user-type');
    let requests = 0;
    page.on('request', (request) => {
      if (request.url().endsWith('/api/cover-page')) requests += 1;
    });
    await page.goto('/sendinn/download?lang=nn&filter=%20,%20');
    await expect(page.getByRole('checkbox')).toHaveCount(2);
    await nextStep(page);
    await expect(page.getByTestId('error-summary').getByRole('link')).toHaveText('Du må velge minst ett vedlegg');
    await expect(attachmentGroup(page).getByText('Du må velge minst ett vedlegg', { exact: true })).toHaveCount(1);
    for (const checkbox of await page.getByRole('checkbox').all()) {
      await expect(checkbox).toHaveAccessibleDescription(/Du må velge minst ett vedlegg/);
    }
    await page.getByTestId('error-summary').getByRole('link').click();
    await expect(page.getByRole('checkbox').first()).toBeFocused();
    expect(requests).toBe(0);
    await page
      .getByRole('group', { name: /Other document/ })
      .getByRole('checkbox')
      .check();
    await page.getByRole('textbox').fill('Additional evidence');
    await nextStep(page);
    await goToPaperSubmission(page);
    const responsePromise = page.waitForResponse('**/sendinn/api/cover-page');
    const download = page.waitForEvent('download');
    await downloadButton(page).click();
    const response = await responsePromise;
    expect(response.status()).toBe(200);
    const body = response.request().postDataJSON();
    expect(body).toMatchObject({ language: 'nb', attachmentFilter: [] });
    expect(body.submission.data.sendinnAttachment2.other[0].value).toBe('leggerVedNaa');
    expect(body.submission.data.sendinnAttachment1?.evidence?.value).not.toBe('leggerVedNaa');
    await expectPdf(await download, 'download');
    await expectMockRequest('proxy.foersteside', expectedDescriptionCoverPage, { strict: true });
    expect(requests).toBe(1);
  });

  test('rejects a malformed JSON body without echoing it', async ({ request }) => {
    const response = await request.post('/sendinn/api/cover-page', {
      headers: { 'content-type': 'application/json' },
      data: '{"private-answer":broken}',
    });
    expect(response.status()).toBe(400);
    const body = await response.text();
    expect(JSON.parse(body)).toMatchObject({ errorCode: 'BAD_REQUEST', message: 'Invalid JSON request body' });
    expect(body).not.toContain('private-answer');
  });

  test('starts over on a full reload without storing answers in the route', async ({ page, mockEndpoint }) => {
    await reachPaperSubmission(page, mockEndpoint);
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === '/sendinn/download/send-i-posten' && [...url.searchParams.keys()].join(',') === 'filter',
    );
    await page.reload();
    await expect(page.getByTestId('error-summary').getByRole('heading')).toBeFocused();
    await expect(downloadButton(page)).toHaveCount(0);
    await page.getByTestId('error-summary').getByRole('link').first().click();
    await expect(unitSelect(page)).toBeFocused();
    await expectSelectedUnit(unitSelect(page));
  });

  test('disables download while pending and restores lost button focus', async ({ page, mockEndpoint }) => {
    await reachPaperSubmission(page, mockEndpoint);
    const pending = await startPendingDownload(page);
    await downloadButton(page).evaluate((button) => button.blur());
    await expect(downloadButton(page)).not.toBeFocused();
    await pending.finish();
    await expect(downloadButton(page)).toBeFocused();
  });

  test('disables download while pending and preserves moved focus', async ({ page, mockEndpoint }) => {
    await reachPaperSubmission(page, mockEndpoint);
    const pending = await startPendingDownload(page);
    const previousButton = page.getByRole('button', { name: 'Forrige steg', exact: true });
    await previousButton.focus();
    await expect(previousButton).toBeFocused();
    await pending.finish();
    await expect(previousButton).toBeFocused();
  });

  test('reports browser download failure and retries without losing the form', async ({ page, mockEndpoint }) => {
    await reachPaperSubmission(page, mockEndpoint);
    await page.evaluate(() => {
      const createObjectURL = URL.createObjectURL;
      URL.createObjectURL = () => {
        URL.createObjectURL = createObjectURL;
        throw new Error('Simulated browser download failure');
      };
    });
    await downloadButton(page).click();
    await expect(page.getByRole('alert')).toBeFocused();
    const download = page.waitForEvent('download');
    await downloadButton(page).click();
    await expectPdf(await download, 'download');
  });

  test('validates direct paper submission navigation and blocks an empty available list before any download', async ({
    page,
    mockEndpoint,
  }) => {
    let downloads = 0;
    page.on('request', (request) => {
      if (request.url().endsWith('/api/cover-page')) downloads += 1;
    });
    await page.goto('/sendinn/download/send-i-posten');
    await expect(page.getByTestId('error-summary').getByRole('heading')).toBeFocused();
    await expect(downloadButton(page)).toHaveCount(0);
    await mockEndpoint('formsApi.form', 'hidden-user-type');
    await page.goto('/sendinn/download/send-i-posten?filter=N6');
    const errors = page.getByTestId('error-summary');
    await expect(errors.getByRole('heading')).toBeFocused();
    await expect(errors.getByRole('link')).toHaveText('Du må velge minst ett vedlegg');
    await expect(page).toHaveURL((url) => url.pathname === '/sendinn/download/oppsummering');
    await expect(downloadButton(page)).toHaveCount(0);
    await errors.getByRole('link').click();
    await expect(page.getByRole('checkbox')).toBeFocused();
    await expect(attachmentGroup(page)).toContainText('Du må velge minst ett vedlegg');
    await page.goto('/sendinn/download/send-i-posten?filter=unknown');
    await expect(
      page.getByText('Ingen dokumenter passer med denne lenken. Gå tilbake og kontroller lenken du brukte.'),
    ).toBeVisible();
    await expect(downloadButton(page)).toHaveCount(0);
    expect(downloads).toBe(0);
  });

  test('revalidates latest selections on the summary and a history entry before allowing another download', async ({
    page,
    mockEndpoint,
    expectMockRequest,
  }) => {
    await reachPaperSubmission(page, mockEndpoint);
    let requests = 0;
    page.on('request', (request) => {
      if (request.url().endsWith('/api/cover-page')) requests += 1;
    });
    await previousStep(page);
    await previousStep(page);
    await page.getByRole('checkbox').uncheck();
    await page.goBack();
    await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
    const errors = page.getByTestId('error-summary');
    await expect(errors.getByRole('link')).toHaveText('Du må velge minst ett vedlegg');
    await expect(downloadButton(page)).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL((url) => url.pathname === '/sendinn/download/oppsummering');
    await expect(errors.getByRole('heading')).toBeFocused();
    await expect(errors.getByRole('link')).toHaveText('Du må velge minst ett vedlegg');
    await expect(downloadButton(page)).toHaveCount(0);
    expect(requests).toBe(0);
    await errors.getByRole('link').click();
    await expect(page.getByRole('checkbox')).toBeFocused();
    await expect(page.getByRole('checkbox')).not.toBeChecked();
    await page.getByRole('checkbox').check();
    await nextStep(page);
    await goToPaperSubmission(page);
    await selectDecoratorLanguage(page, 'en');
    const response = page.waitForResponse('**/sendinn/api/cover-page');
    const download = page.waitForEvent('download');
    await downloadButton(page).click();
    const result = await response;
    expect(result.status()).toBe(200);
    expect(result.request().postDataJSON().submission.data.navUnit).toBe('0101');
    await expectPdf(await download, 'download');
    await expectMockRequest('proxy.foersteside', expectedUnitCoverPage, { strict: true });
    expect(requests).toBe(1);
  });
});
