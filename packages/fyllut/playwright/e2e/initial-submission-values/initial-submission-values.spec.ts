import { expect, test } from '../../fixtures/test';
import { expectSummaryGroup, showAllSteps, visitForm } from '../../helpers/form';

test.describe('Initial submission values', () => {
  test.beforeEach(async ({ page }) => {
    await visitForm(page, '/fyllut/initialsubmissionvalues/defaults?sub=paper');
  });

  test('renders authored defaults from submission state', async ({ page }) => {
    await expect(
      page.getByRole('radiogroup', { name: 'Default radio' }).getByRole('radio', { name: 'Second option' }),
    ).toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Default checkbox' })).toBeChecked();
    await expect(page.getByRole('combobox', { name: 'Default select' })).toHaveValue('second');

    const selectBoxes = page.getByRole('group', { name: 'Default select boxes' });
    await expect(selectBoxes.getByRole('checkbox', { name: 'First option' })).toBeChecked();
    await expect(selectBoxes.getByRole('checkbox', { name: 'Second option' })).not.toBeChecked();
  });

  test('includes a default from an unvisited page in the summary', async ({ page }) => {
    await showAllSteps(page);
    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();

    await expectSummaryGroup(page, 'Unvisited defaults', [{ label: 'Unvisited default', value: 'Second option' }]);
  });

  test('clears a hidden default and restores it when shown again', async ({ page }) => {
    const conditionalRadio = page
      .getByRole('radiogroup', { name: 'Conditional default' })
      .getByRole('radio', { name: 'Second option' });
    await expect(conditionalRadio).toBeChecked();

    await page.getByRole('checkbox', { name: 'Show conditional default' }).uncheck();
    await expect(page.getByRole('radiogroup', { name: 'Conditional default' })).toHaveCount(0);

    await showAllSteps(page);
    await page.getByRole('link', { name: 'Oppsummering', exact: true }).click();
    await expect(page.getByText('Conditional default')).toHaveCount(0);

    await page.getByRole('link', { name: 'Defaults', exact: true }).click();
    await page.getByRole('checkbox', { name: 'Show conditional default' }).check();
    await expect(conditionalRadio).toBeChecked();
  });
});
