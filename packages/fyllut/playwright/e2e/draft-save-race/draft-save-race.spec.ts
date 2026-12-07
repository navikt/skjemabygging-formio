import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';

const DRAFT_ID = '7ba1edc9-8635-47ac-864b-4d9033bb28c9';
const DRAFT_URL = `/fyllut/api/send-inn/soknad/${DRAFT_ID}`;
const ANSWERS_URL = `/fyllut/draftsaverace/answers?sub=digital&innsendingsId=${DRAFT_ID}`;

type Deferred = { promise: Promise<void>; resolve: () => void };

const deferred = (): Deferred => {
  let resolve!: () => void;
  const promise = new Promise<void>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
};

const draftResponse = (submission: Record<string, unknown>) => ({
  innsendingsId: DRAFT_ID,
  hoveddokumentVariant: { document: { data: submission, language: 'nb' } },
  endretDato: '2026-09-29T12:00:00.000Z',
  skalSlettesDato: '2026-10-27T12:00:00.000Z',
});

const interceptDraftRoutes = async (
  page: Page,
  first: Deferred,
  { next = first, failOn }: { next?: Deferred; failOn?: number } = {},
) => {
  let storedSubmission: Record<string, unknown> = { data: { answer: 'Initial answer' }, selfDeclaration: true };
  const requests: Record<string, unknown>[] = [];

  await page.route(`**${DRAFT_URL}`, async (route) => {
    if (route.request().method() === 'GET') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(draftResponse(storedSubmission)),
      });
      return;
    }
    await route.continue();
  });

  await page.route('**/fyllut/api/send-inn/soknad', async (route) => {
    if (route.request().method() !== 'PUT') {
      await route.continue();
      return;
    }
    const body = route.request().postDataJSON() as { submission: Record<string, unknown> };
    requests.push(body.submission);
    const callNumber = requests.length;
    if (callNumber === failOn) {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Save failed' }),
      });
      return;
    }
    await (callNumber === 1 ? first.promise : next.promise);
    storedSubmission = body.submission;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(draftResponse(storedSubmission)),
    });
  });

  return requests;
};

test.describe('Edits during draft saving', () => {
  test('waits for the latest edit, uses the latest panel order, and restores the saved answer on resume', async ({
    page,
  }) => {
    const first = deferred();
    const second = deferred();
    const requests = await interceptDraftRoutes(page, first, { next: second });

    await visitForm(page, ANSWERS_URL);
    await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue('Initial answer');

    const firstResponse = page.waitForResponse(
      (response) => response.request().method() === 'PUT' && response.url().endsWith('/fyllut/api/send-inn/soknad'),
    );
    await saveAndContinue(page);
    await expect.poll(() => requests.length).toBe(1);

    await page.getByRole('textbox', { name: 'Answer' }).fill('Latest answer');
    await page.getByRole('checkbox', { name: /^Show extra page/ }).check();

    const secondResponse = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith('/fyllut/api/send-inn/soknad') &&
        response.request().postDataJSON().submission.data.answer === 'Latest answer',
    );
    first.resolve();
    await firstResponse;
    await expect.poll(() => requests.length).toBe(2);
    await expect(page.getByRole('heading', { name: 'Answers', level: 2 })).toBeVisible();

    second.resolve();
    const finalSave = await secondResponse;
    expect(finalSave.request().postDataJSON().submission.data).toMatchObject({
      answer: 'Latest answer',
      extraPage: true,
    });
    await expect(page.getByRole('heading', { name: 'Extra page', level: 2 })).toBeVisible();
    expect(requests).toHaveLength(2);

    await visitForm(page, ANSWERS_URL);
    await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue('Latest answer');
    await expect(page.getByRole('checkbox', { name: /^Show extra page/ })).toBeChecked();
  });

  test('keeps the latest answer on the page when a follow-up save fails and allows retry', async ({ page }) => {
    const first = deferred();
    const requests = await interceptDraftRoutes(page, first, { failOn: 2 });

    await visitForm(page, ANSWERS_URL);
    await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue('Initial answer');

    await saveAndContinue(page);
    await expect.poll(() => requests.length).toBe(1);

    await page.getByRole('textbox', { name: 'Answer' }).fill('Keep this answer');
    const failedSave = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith('/fyllut/api/send-inn/soknad') &&
        response.status() === 500,
    );
    first.resolve();
    await failedSave;

    await expect(page.getByText('Vi klarte ikke å lagre søknaden. Vennligst prøv igjen senere.')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Answers', level: 2 })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue('Keep this answer');

    const retrySave = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith('/fyllut/api/send-inn/soknad') &&
        response.status() === 200,
    );
    await saveAndContinue(page);
    expect((await retrySave).request().postDataJSON().submission.data.answer).toBe('Keep this answer');
    await expect(page.getByRole('heading', { name: 'Next page', level: 2 })).toBeVisible();
    expect(requests).toHaveLength(3);
  });

  test('revalidates an answer cleared during saving before navigating', async ({ page }) => {
    const first = deferred();
    const requests = await interceptDraftRoutes(page, first);

    await visitForm(page, ANSWERS_URL);
    await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue('Initial answer');

    await saveAndContinue(page);
    await expect.poll(() => requests.length).toBe(1);

    await page.getByRole('textbox', { name: 'Answer' }).clear();
    const clearedSave = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith('/fyllut/api/send-inn/soknad') &&
        response.request().postDataJSON().submission.data.answer === '',
    );
    first.resolve();
    await clearedSave;

    await expect(page.getByRole('heading', { name: 'Answers', level: 2 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Du må fylle ut: Answer' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue('');

    await page.getByRole('textbox', { name: 'Answer' }).fill('Valid again');
    const validSave = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith('/fyllut/api/send-inn/soknad') &&
        response.request().postDataJSON().submission.data.answer === 'Valid again',
    );
    await saveAndContinue(page);
    await validSave;
    await expect(page.getByRole('heading', { name: 'Next page', level: 2 })).toBeVisible();
  });

  test('does not navigate back from the summary when an earlier page finishes saving', async ({ page }) => {
    const first = deferred();
    const requests = await interceptDraftRoutes(page, first);

    await visitForm(page, ANSWERS_URL);
    await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue('Initial answer');

    const saveResponse = page.waitForResponse(
      (response) => response.request().method() === 'PUT' && response.url().endsWith('/fyllut/api/send-inn/soknad'),
    );
    await saveAndContinue(page);
    await expect.poll(() => requests.length).toBe(1);

    await showAllSteps(page);
    await page.getByRole('link', { name: 'Oppsummering' }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering', level: 2 })).toBeVisible();

    first.resolve();
    await saveResponse;
    await expect(page.getByRole('heading', { name: 'Oppsummering', level: 2 })).toBeVisible();
  });

  test('requires the self-declaration if it is unchecked while the introduction is saving', async ({ page }) => {
    const declarationError = 'Du må bekrefte at du vil svare så riktig som du kan.';
    const first = deferred();
    const requests = await interceptDraftRoutes(page, first);

    await visitForm(page, `/fyllut/draftsaverace?sub=digital&innsendingsId=${DRAFT_ID}`);
    const declarationCheckbox = page.getByRole('checkbox', {
      name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/,
    });
    await expect(declarationCheckbox).toBeChecked();

    await page.getByRole('button', { name: /^(Start utfylling|Lagre og fortsett)$/ }).click();
    await expect.poll(() => requests.length).toBe(1);

    await declarationCheckbox.uncheck();
    const uncheckedSave = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith('/fyllut/api/send-inn/soknad') &&
        response.request().postDataJSON().submission.selfDeclaration === false,
    );
    first.resolve();
    await uncheckedSave;

    await expect(page.getByText(declarationError)).toBeVisible();
    await expect(declarationCheckbox).not.toBeChecked();
    await expect(page).toHaveURL(/\/fyllut\/draftsaverace\?/);
    await expect(page.getByRole('heading', { name: 'Introduksjon', level: 2 })).toBeVisible();

    await declarationCheckbox.check();
    await expect(page.getByText(declarationError)).toHaveCount(0);

    const checkedSave = page.waitForResponse(
      (response) =>
        response.request().method() === 'PUT' &&
        response.url().endsWith('/fyllut/api/send-inn/soknad') &&
        response.request().postDataJSON().submission.selfDeclaration === true,
    );
    await page.getByRole('button', { name: /^(Start utfylling|Lagre og fortsett)$/ }).click();
    await checkedSave;
    await expect(page.getByRole('heading', { name: 'Answers', level: 2 })).toBeVisible();
  });
});
