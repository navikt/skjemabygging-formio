import { expect, test } from '../../fixtures/test';
import { editSummaryGroup, saveAndContinue, visitForm } from '../../helpers/form';

const waitForDraftUpdate = (page: import('@playwright/test').Page) =>
  page.waitForResponse(
    (response) => response.request().method() === 'PUT' && response.url().includes('/fyllut/api/send-inn/soknad'),
  );

test.describe('Nested condition scope', () => {
  test('uses the nested row for visibility, validation, summary, and saved answers', async ({ page }) => {
    const createDraft = page.waitForResponse(
      (response) => response.request().method() === 'POST' && response.url().includes('/fyllut/api/send-inn/soknad'),
    );
    await visitForm(page, '/fyllut/nestedconditions?sub=digital');
    expect((await createDraft).status()).toBe(200);

    const initialSave = waitForDraftUpdate(page);
    await saveAndContinue(page);
    expect((await initialSave).status()).toBe(200);
    await expect(page.getByRole('heading', { level: 2, name: 'Expenses' })).toBeVisible();

    await page.getByRole('checkbox', { name: /^Root toggle/ }).check();
    await expect(page.getByRole('textbox', { name: 'Expense details' })).toHaveCount(0);
    await expect(page.getByText('Include documentation for these expenses.')).toHaveCount(0);

    const includeDetails = page.getByRole('checkbox', { name: /^Include expense details/ });
    await includeDetails.click();
    const detailsInput = page.getByRole('textbox', { name: 'Expense details' });
    await expect(detailsInput).toBeVisible();
    await expect(page.getByText('Include documentation for these expenses.')).toBeVisible();
    await expect(includeDetails).toBeFocused();

    await saveAndContinue(page);
    await expect(page.getByRole('link', { name: 'Du må fylle ut: Expense details' })).toBeVisible();

    await detailsInput.fill('Parking receipt');
    const saveWithDetails = waitForDraftUpdate(page);
    await saveAndContinue(page);
    const savedBody = (await saveWithDetails).request().postDataJSON() as {
      submission: { data: { journey: { expenses: { details?: string } } } };
    };
    expect(savedBody.submission.data.journey.expenses.details).toBe('Parking receipt');

    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    await expect(page.getByText('Parking receipt')).toBeVisible();

    await editSummaryGroup(page, 'Expenses');
    await expect(detailsInput).toHaveValue('Parking receipt');

    await includeDetails.click();
    await expect(detailsInput).toHaveCount(0);
    await expect(page.getByText('Include documentation for these expenses.')).toHaveCount(0);
    await expect(includeDetails).toBeFocused();

    await includeDetails.check();
    await expect(detailsInput).toHaveValue('');
    await saveAndContinue(page);
    await expect(page.getByRole('link', { name: 'Du må fylle ut: Expense details' })).toBeVisible();

    await includeDetails.uncheck();
    await expect(page.getByRole('link', { name: 'Du må fylle ut: Expense details' })).toHaveCount(0);

    const saveWithoutDetails = waitForDraftUpdate(page);
    await saveAndContinue(page);
    const clearedBody = (await saveWithoutDetails).request().postDataJSON() as {
      submission: { data: { journey: { expenses: Record<string, unknown> } } };
    };
    expect(clearedBody.submission.data.journey.expenses).not.toHaveProperty('details');

    await expect(page.getByRole('heading', { level: 2, name: 'Oppsummering' })).toBeVisible();
    await expect(page.getByText('Parking receipt')).toHaveCount(0);
  });
});
