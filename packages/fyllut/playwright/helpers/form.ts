import { expect, type Locator, type Page } from '@playwright/test';

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Aksel's FormSummary renders a plain div with no ARIA role, and SummaryIntroPage omits data-cy="form-summary-panel".
const summaryGroup = (page: Page, heading: string) =>
  page.locator('.aksel-form-summary').filter({
    has: page.getByRole('heading', {
      level: 3,
      name: new RegExp(`^${escapeRegExp(heading)}(?:\\s*(?:Opplysninger mangler|Information is missing))?$`),
    }),
  });

const expectSummaryGroup = async (
  page: Page,
  heading: string,
  answers: ReadonlyArray<{ label: string; value: string }>,
) => {
  const group = summaryGroup(page, heading);
  await expect(group).toHaveCount(1);
  await expect(group.getByRole('term')).toHaveCount(answers.length);
  for (const [index, { label, value }] of answers.entries()) {
    await expect(group.getByRole('term').nth(index)).toContainText(label);
    await expect(group.getByRole('definition').nth(index)).toContainText(value);
  }
};

const editSummaryGroup = async (page: Page, heading: string) => {
  const group = summaryGroup(page, heading);
  await expect(group).toHaveCount(1);
  await group.getByRole('link', { name: /^(Endre svar|Edit answer)$/ }).click();
};

const attachmentUploadSection = (page: Page, title: string) =>
  page.getByTestId('attachment-upload').filter({ hasText: title });

// Third-party Skyra custom element has no implicit ARIA role or accessible label until its external script runs.
const skyraSurvey = (page: Page) => page.locator('skyra-survey');

// Third-party UX Signals embed container exposes only its data attribute before the external script mounts.
const uxSignalsEmbed = (page: Page) => page.locator('[data-uxsignals-embed]');

const captchaHoneypot = (page: Page) => page.getByTestId('firstName');

// Form components expose data-component-key on their wrapper when tests need to scope to a specific key without a unique label.
const componentByKey = (page: Page, key: string) => page.locator(`[data-component-key="${key}"]`);

// Native file inputs are visually hidden inside Aksel's FileUpload.Dropzone and carry no accessible role for setInputFiles.
const fileInput = (scope: Page | Locator) => scope.locator('input[type="file"]');

const visitForm = async (page: Page, path: string) => {
  const config = page.waitForResponse(
    (response) => response.url().includes('/fyllut/api/config') && response.request().method() === 'GET',
  );
  const form = page.waitForResponse(
    (response) => /\/fyllut\/api\/forms\/[^/?]+(?:\?|$)/.test(response.url()) && response.request().method() === 'GET',
  );
  const translations = page.waitForResponse(
    (response) =>
      /\/fyllut\/api\/(?:translations\/[^/]+|forms\/[^/]+\/translations)(?:\?|$)/.test(response.url()) &&
      response.request().method() === 'GET',
  );
  await page.goto(path);
  for (const response of await Promise.all([config, form, translations])) {
    expect(response.ok(), `Loading ${response.url()}`).toBeTruthy();
  }
};

const nextStep = async (page: Page) => {
  await page.getByRole('button', { name: /^(Neste steg|Next step)$/ }).click();
};

const previousStep = async (page: Page) => {
  await page.getByRole('button', { name: /^(Forrige steg|Previous step)$/ }).click();
};

const saveAndContinue = async (page: Page) => {
  await page.getByRole('button', { name: /^(Lagre og fortsett|Save and continue)$/ }).click();
};

// Aksel's FormProgress sets no aria-expanded, so only the collapsible's data-state shows that the steps are open.
const showAllSteps = async (page: Page) => {
  await page.getByRole('button', { name: /Vis alle steg|Show all steps/ }).click();
  await expect(page.locator('.aksel-form-progress__collapsible')).toHaveAttribute('data-state', 'open');
};

// Returns what the request sent, so the test can check the values it entered.
const downloadApplication = async (page: Page) => {
  const download = page.waitForResponse(
    (response) =>
      response.request().method() === 'POST' &&
      response.url().includes('/fyllut/api/documents/cover-page-and-application'),
  );
  await page.getByRole('button', { name: /^(Last ned skjema|Download form)$/ }).click();
  const response = await download;
  expect(response.status()).toBe(200);
  const body = response.request().postDataJSON() as { submission: string; formPath: string };
  return { formPath: body.formPath, data: JSON.parse(body.submission).data as Record<string, unknown> };
};

export {
  attachmentUploadSection,
  captchaHoneypot,
  componentByKey,
  downloadApplication,
  editSummaryGroup,
  expectSummaryGroup,
  fileInput,
  nextStep,
  previousStep,
  saveAndContinue,
  showAllSteps,
  skyraSurvey,
  summaryGroup,
  uxSignalsEmbed,
  visitForm,
};
