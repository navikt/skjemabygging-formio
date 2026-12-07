import { expect, test, type Locator, type Page } from '@test';
import { previousStep, saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';
import { expectedDigitalSubmission, expectedPdfRequest } from './expected';

const TEXT_FILE = (name: string) => ({
  name,
  mimeType: 'text/plain',
  buffer: Buffer.from(`File content for ${name}`),
});

const PENDING_OPERATIONS_MESSAGE =
  'Vent til opplasting eller sletting av vedlegg er ferdig før du sender inn skjemaet.';
const DELETE_FILE_ERROR = 'Det oppstod en feil under sletting av filen. Prøv igjen senere.';

const uploadFileWithButton = async (page: Page, uploadButton: Locator, fileName: string) => {
  const upload = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes('/fyllut/api/send-inn/digital-application/') &&
      response.url().includes('/attachments/'),
  );
  const [fileChooser] = await Promise.all([page.waitForEvent('filechooser'), uploadButton.click()]);
  await fileChooser.setFiles(TEXT_FILE(fileName));
  expect((await upload).status()).toBe(201);
  await expect(page.getByText(fileName).first()).toBeVisible();
};

const navigateToAttachmentsStep = async (page: Page) => {
  await visitForm(page, '/fyllut/digitalattachmentupload?sub=digital');
  await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
  await saveAndContinue(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Dine opplysninger' })).toBeVisible();
  await saveAndContinue(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Diverse' })).toBeVisible();
  await page
    .getByRole('radiogroup', { name: /Radiopanel 1/ })
    .getByRole('radio', { name: 'Radiovalg 1' })
    .check();
  await saveAndContinue(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();
};

const uploadAllAttachmentsAndGoToSummary = async (page: Page) => {
  const uploadButtons = page.getByRole('button', { name: 'Velg fil', exact: true });

  await uploadFileWithButton(page, uploadButtons.first(), 'test.txt');

  await page
    .getByRole('radiogroup', { name: /^Vedlegg 1/ })
    .getByRole('radio', { name: 'Jeg laster opp dette nå' })
    .check();
  await uploadFileWithButton(page, uploadButtons.first(), 'small-file.txt');

  await page
    .getByRole('radiogroup', { name: /^Vedlegg 2/ })
    .getByRole('radio', { name: 'Jeg laster opp dette nå' })
    .check();
  await uploadFileWithButton(page, uploadButtons.first(), 'another-small-file.txt');

  await page
    .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
    .getByRole('radio', { name: 'Jeg laster opp dette nå' })
    .check();
  await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).fill('Annet vedlegg 1');
  await uploadFileWithButton(page, uploadButtons.first(), 'test.txt');

  await saveAndContinue(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
};

type Deferred = { promise: Promise<void>; resolve: () => void };

const deferred = (): Deferred => {
  let resolve!: () => void;
  const promise = new Promise<void>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
};

const blockSubmissionWhilePending = async (
  page: Page,
  operation: 'upload' | 'delete',
  outcome: 'success' | 'failure',
) => {
  let submitRequests = 0;
  await page.route('**/fyllut/api/send-inn/digital-application/*', async (route) => {
    if (route.request().method() === 'POST' && !route.request().url().includes('/attachments/')) {
      submitRequests += 1;
    }
    await route.continue();
  });

  const gate = deferred();
  const urlPattern =
    operation === 'upload'
      ? '**/fyllut/api/send-inn/digital-application/*/attachments/*'
      : '**/fyllut/api/send-inn/digital-application/*/attachments/*/*';
  const expectedMethod = operation === 'upload' ? 'POST' : 'DELETE';
  let intercepted = false;

  await page.route(urlPattern, async (route) => {
    if (route.request().method() !== expectedMethod || intercepted) {
      await route.continue();
      return;
    }
    intercepted = true;
    await gate.promise;
    if (outcome === 'failure') {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ errorCode: 'SERVICE_UNAVAILABLE' }),
      });
    } else if (operation === 'delete') {
      await route.fulfill({ status: 204 });
    } else {
      await route.continue();
    }
  });

  await previousStep(page);
  await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();

  const pendingResponse = page.waitForResponse(
    (response) =>
      response.request().method() === expectedMethod &&
      response.url().includes('/fyllut/api/send-inn/digital-application/') &&
      response.url().includes('/attachments/'),
  );

  if (operation === 'upload') {
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByRole('button', { name: 'Last opp flere filer', exact: true }).first().click(),
    ]);
    await fileChooser.setFiles(TEXT_FILE('another-small-file.txt'));
  } else {
    await page.getByRole('button', { name: 'Slett filen' }).first().click();
  }

  await expect.poll(() => intercepted).toBe(true);
  await page.getByRole('textbox', { name: /Kommentar til vedlegg/ }).fill('Edited while pending');
  await saveAndContinue(page);

  await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
  const sendButton = page.getByRole('button', { name: 'Send til Nav', exact: true });
  await expect(sendButton).toBeEnabled();
  await expect(sendButton).toHaveAttribute('data-variant', 'secondary');
  await expect(page.getByText(PENDING_OPERATIONS_MESSAGE)).toHaveCount(0);

  await sendButton.click();
  await expect(page.getByText(PENDING_OPERATIONS_MESSAGE)).toBeVisible();
  expect(submitRequests).toBe(0);
  await expect(page.getByText('Edited while pending')).toBeVisible();

  gate.resolve();
  const expectedStatus = outcome === 'failure' ? 503 : operation === 'upload' ? 201 : 204;
  expect((await pendingResponse).status()).toBe(expectedStatus);

  await expect(sendButton).toBeEnabled();
  await expect(page.getByText(PENDING_OPERATIONS_MESSAGE)).toHaveCount(0);
  await expect(sendButton).toHaveAttribute('data-variant', operation === 'upload' ? 'primary' : 'secondary');
};

test.describe('Digital submission with attachments uploaded in Fyllut', () => {
  test.beforeEach(async ({ page }) => {
    await navigateToAttachmentsStep(page);
  });

  test('shows validation errors when files are not uploaded and focuses upload button from error summary', async ({
    page,
  }) => {
    await page
      .getByRole('radiogroup', { name: /Vedlegg 1/ })
      .getByRole('radio', { name: 'Jeg laster opp dette nå' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Vedlegg 2/ })
      .getByRole('radio', { name: 'Jeg laster opp dette nå' })
      .check();
    await page
      .getByRole('radiogroup', { name: /Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Jeg laster opp dette nå' })
      .check();

    await saveAndContinue(page);

    const validationErrors = [
      'Du må laste opp fil: Vedlegg 1',
      'Du må laste opp fil: Vedlegg 2',
      'Du må laste opp fil: Annen dokumentasjon',
      'Du må laste opp fil: Vedlegg upload-only',
    ];
    for (const message of validationErrors) {
      await expect(page.getByRole('link', { name: message })).toBeVisible();
    }

    await page.getByRole('link', { name: 'Du må laste opp fil: Vedlegg 1' }).click();
    await expect(page.getByRole('button', { name: 'Velg fil', exact: true }).first()).toBeFocused();
  });

  test('renders attachments together with regular components without attachment-panel metadata', async ({ page }) => {
    await expect(page.getByText('Kontroller at vedleggene er riktige før du fortsetter.')).toBeVisible();
    await page.getByRole('textbox', { name: /Kommentar til vedlegg/ }).fill('Relevant kommentar');

    await showAllSteps(page);
    await page.getByRole('link', { name: 'Oppsummering' }).click();

    const summaryGroup = page
      .getByTestId('form-summary-panel')
      .filter({ has: page.getByRole('heading', { level: 3, name: /^Vedlegg/ }) });
    await expect(summaryGroup).toContainText('Kommentar til vedlegg');
    await expect(summaryGroup).toContainText('Relevant kommentar');
  });

  test('renders the description as formatted text before and after upload', async ({ page }) => {
    const description = 'Har du noen annen dokumentasjon du ønsker å legge ved?';

    await expect(page.getByText(description)).toBeVisible();
    await expect(page.getByText('<p>')).toHaveCount(0);

    await page
      .getByRole('radiogroup', { name: /^Annen dokumentasjon/ })
      .getByRole('radio', { name: 'Jeg laster opp dette nå' })
      .check();
    await page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' }).fill('Annet vedlegg 1');
    await uploadFileWithButton(page, page.getByRole('button', { name: 'Velg fil', exact: true }).last(), 'test.txt');

    await expect(page.getByText(description)).toBeVisible();
    await expect(page.getByText('<p>')).toHaveCount(0);
  });

  test('removes the title when other documentation is no longer uploaded', async ({ page }) => {
    await page
      .getByRole('radiogroup', { name: /^Vedlegg 1/ })
      .getByRole('radio', { name: 'Jeg laster opp dette senere' })
      .check();
    await page
      .getByRole('radiogroup', { name: /^Vedlegg 2/ })
      .getByRole('radio', { name: 'Jeg laster opp dette senere' })
      .check();
    await uploadFileWithButton(page, page.getByRole('button', { name: 'Velg fil', exact: true }).first(), 'test.txt');

    const otherGroup = page.getByRole('radiogroup', { name: /^Annen dokumentasjon/ });
    await otherGroup.getByRole('radio', { name: 'Jeg laster opp dette nå' }).check();
    const titleInput = page.getByRole('textbox', { name: 'Gi vedlegget et beskrivende navn' });
    await titleInput.fill('Abandoned title');
    await titleInput.clear();
    await otherGroup.getByRole('radio', { name: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved' }).check();

    const saveDraft = page.waitForRequest(
      (request) => request.method() === 'PUT' && request.url().endsWith('/fyllut/api/send-inn/soknad'),
    );
    await saveAndContinue(page);

    const request = await saveDraft;
    const body = request.postDataJSON() as { submission: { data: Record<string, unknown> } };
    const otherAttachments = Object.values(body.submission.data)
      .flat()
      .filter((value): value is { type?: string; value?: string; title?: string } =>
        Boolean(value && typeof value === 'object' && 'type' in value && value.type === 'other'),
      );
    expect(otherAttachments).toHaveLength(1);
    expect(otherAttachments[0]).toMatchObject({ value: 'nei' });
    expect(otherAttachments[0]).not.toHaveProperty('title');
  });

  test.describe('uploading files', () => {
    test.beforeEach(async ({ page }) => {
      await uploadAllAttachmentsAndGoToSummary(page);
    });

    test('shows uploaded attachments on summary page', async ({ page }) => {
      const summaryGroup = page
        .getByTestId('form-summary-panel')
        .filter({ has: page.getByRole('heading', { level: 3, name: 'Vedlegg', exact: true }) });
      await expect(summaryGroup).toContainText('Vedlegg 1');
      await expect(summaryGroup).toContainText('Vedlegg 2');
      await expect(summaryGroup).toContainText('Vedlegg upload-only');
      await expect(summaryGroup).toContainText('Annet vedlegg 1');
    });

    test('blocks submission during a pending upload and recovers after success', async ({ page }) => {
      await blockSubmissionWhilePending(page, 'upload', 'success');
      await expect(page.getByRole('button', { name: 'Send til Nav', exact: true })).toHaveAttribute(
        'data-variant',
        'primary',
      );
    });

    test('blocks submission during a pending upload and recovers after failure', async ({ page }) => {
      await blockSubmissionWhilePending(page, 'upload', 'failure');
      await expect(page.getByRole('button', { name: 'Send til Nav', exact: true })).toHaveAttribute(
        'data-variant',
        'primary',
      );
    });

    test('blocks submission during a pending delete and recovers after success', async ({ page }) => {
      await blockSubmissionWhilePending(page, 'delete', 'success');
      await expect(page.getByRole('button', { name: 'Send til Nav', exact: true })).toHaveAttribute(
        'data-variant',
        'secondary',
      );
    });

    test('blocks submission during a pending delete and recovers after failure with retry', async ({ page }) => {
      await blockSubmissionWhilePending(page, 'delete', 'failure');

      await page.getByRole('button', { name: 'Fortsett utfylling' }).first().click();
      await expect(page.getByRole('heading', { level: 2, name: 'Vedlegg' })).toBeVisible();

      await expect(page.getByRole('link', { name: 'small-file.txt', exact: true })).toBeVisible();
      await expect(page.getByText(DELETE_FILE_ERROR)).toBeVisible();

      const retryDelete = page.waitForResponse(
        (response) =>
          response.request().method() === 'DELETE' &&
          response.url().includes('/fyllut/api/send-inn/digital-application/') &&
          response.url().includes('/attachments/'),
      );
      await page.getByRole('button', { name: 'Slett filen' }).first().click();
      expect((await retryDelete).status()).toBe(204);
      await expect(page.getByRole('link', { name: 'small-file.txt', exact: true })).toHaveCount(0);
      await expect(page.getByText(DELETE_FILE_ERROR)).toHaveCount(0);

      await uploadFileWithButton(
        page,
        page.getByRole('button', { name: 'Velg fil', exact: true }).first(),
        'small-file.txt',
      );
      await saveAndContinue(page);
      await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Send til Nav', exact: true })).toHaveAttribute(
        'data-variant',
        'primary',
      );
    });

    test('submits attachments and grants the user digital access', async ({ page, expectMockRequest }) => {
      const submit = page.waitForResponse(
        (response) =>
          response.request().method() === 'POST' &&
          response.url().includes('/fyllut/api/send-inn/digital-application/') &&
          !response.url().includes('/attachments/'),
      );
      await page.getByRole('button', { name: 'Send til Nav', exact: true }).click();
      expect((await submit).status()).toBe(200);

      await expectMockRequest('familiePdf.createPdf', expectedPdfRequest);
      await expectMockRequest('innsending.submitDigital', expectedDigitalSubmission);

      await expect(page.getByRole('heading', { level: 2, name: 'Kvittering' })).toBeVisible();
      await expect(page.getByText('Vedlegg 1', { exact: true })).toBeVisible();
      await expect(page.getByText('Vedlegg 2', { exact: true })).toBeVisible();
      await expect(page.getByText('Vedlegg upload-only', { exact: true })).toBeVisible();
      await expect(page.getByText('Annet vedlegg 1', { exact: true })).toBeVisible();
    });
  });
});
