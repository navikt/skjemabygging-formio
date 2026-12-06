import { expect, type Page } from '@playwright/test';

const expectSummaryGroup = async (
  page: Page,
  heading: string,
  answers: ReadonlyArray<{ label: string; value: string }>,
) => {
  const group = page
    .getByTestId('form-summary-panel')
    .filter({ has: page.getByRole('heading', { level: 3, name: heading, exact: true }) });
  await expect(group).toHaveCount(1);
  await expect(group.getByRole('term')).toHaveCount(answers.length);
  for (const [index, { label, value }] of answers.entries()) {
    await expect(group.getByRole('term').nth(index)).toContainText(label);
    await expect(group.getByRole('definition').nth(index)).toContainText(value);
  }
};

const editSummaryGroup = async (page: Page, heading: string) => {
  const group = page
    .getByTestId('form-summary-panel')
    .filter({ has: page.getByRole('heading', { level: 3, name: heading, exact: true }) });
  await expect(group).toHaveCount(1);
  await group.getByRole('link', { name: /^(Endre svar|Edit answers)$/ }).click();
};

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
  downloadApplication,
  editSummaryGroup,
  expectSummaryGroup,
  nextStep,
  previousStep,
  saveAndContinue,
  showAllSteps,
  visitForm,
};
