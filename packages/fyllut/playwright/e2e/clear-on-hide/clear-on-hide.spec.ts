import { expect, test } from '../../fixtures/test';
import { showAllSteps, summaryGroup, visitForm } from '../../helpers/form';

test.describe('Clear on hide', () => {
  test.beforeEach(async ({ page }) => {
    await visitForm(page, '/fyllut/clearonhide/basic?sub=paper');
    await showAllSteps(page);
  });

  test('clears value when hidden and shown again at root', async ({ page }) => {
    await page.getByRole('checkbox', { name: /Show TextField/ }).check();
    await page.getByRole('textbox', { name: /TextField/ }).fill('Text');

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(summaryGroup(page, 'Basic').getByText('Text', { exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Basic', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField/ }).uncheck();

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(summaryGroup(page, 'Basic').getByText('Text', { exact: true })).toHaveCount(0);

    await page.getByRole('link', { name: 'Basic', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField/ }).check();
    await expect(page.getByRole('textbox', { name: /TextField/ })).toHaveValue('');
  });

  test('clears value when hidden and shown again within a container', async ({ page }) => {
    await page.getByRole('link', { name: 'Within Container', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField in Container/ }).check();
    await page.getByRole('textbox', { name: /TextField/ }).fill('Text');

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(summaryGroup(page, 'Within Container').getByText('Text', { exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Within Container', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField in Container/ }).uncheck();

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(summaryGroup(page, 'Within Container').getByText('Text', { exact: true })).toHaveCount(0);

    await page.getByRole('link', { name: 'Within Container', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField in Container/ }).check();
    await expect(page.getByRole('textbox', { name: /TextField/ })).toHaveValue('');
  });

  test('clears value when hidden and shown again within a data grid', async ({ page }) => {
    await page.getByRole('link', { name: 'Within DataGrid', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField in DataGrid/ }).check();
    await page.getByRole('textbox', { name: /TextField/ }).fill('Text');

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(summaryGroup(page, 'Within DataGrid').getByText('Text', { exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Within DataGrid', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField in DataGrid/ }).uncheck();

    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering' })).toBeVisible();
    await expect(summaryGroup(page, 'Within DataGrid').getByText('Text', { exact: true })).toHaveCount(0);

    await page.getByRole('link', { name: 'Within DataGrid', exact: true }).click();
    await page.getByRole('checkbox', { name: /Show TextField in DataGrid/ }).check();
    await expect(page.getByRole('textbox', { name: /TextField/ })).toHaveValue('');
  });
});
