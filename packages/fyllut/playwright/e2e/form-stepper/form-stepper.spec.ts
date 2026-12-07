import { expect, test } from '@test';
import { nextStep, saveAndContinue, showAllSteps, visitForm } from '../../helpers/form';

test.describe('Form stepper', () => {
  test('returns to the intro page when the Introduksjon step is clicked', async ({ page }) => {
    await visitForm(page, '/fyllut/formstepperintro?sub=paper');

    await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
    await nextStep(page);
    await expect(page.getByRole('heading', { name: 'Dine opplysninger' })).toBeVisible();
    await expect(page).toHaveURL(/\/fyllut\/formstepperintro\//);

    await showAllSteps(page);
    await page.getByRole('link', { name: 'Introduksjon', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Introduksjon' })).toBeVisible();
    await expect(page).toHaveURL(/\/fyllut\/formstepperintro(\?|$)/);
  });

  test('evaluates utils condition in panel conditional', async ({ page }) => {
    await visitForm(page, '/fyllut/formsteppercheckcondition/diversedata?sub=paper');
    await showAllSteps(page);

    await expect(page.getByRole('link', { name: 'Viktige data', exact: true })).toHaveCount(0);

    await page.getByRole('textbox', { name: 'Startdato (dd.mm.åååå)' }).fill('31.12.1989');
    await expect(page.getByRole('link', { name: 'Viktige data', exact: true })).toBeVisible();
  });

  test('evaluates dataFetcher condition in panel conditional', async ({ page, mockEndpoint }) => {
    await mockEndpoint('registerData.activities', 'two-activities');
    await visitForm(page, '/fyllut/formsteppercheckcondition?sub=digital');

    await saveAndContinue(page);
    await showAllSteps(page);
    await expect(page.getByRole('link', { name: 'Mer om aktiviteter', exact: true })).toHaveCount(0);

    await page.getByRole('link', { name: 'Diverse data', exact: true }).click();
    const activityGroup = page.getByRole('group', { name: /Aktivitetsvelger/ });
    await expect(activityGroup).toBeVisible();
    await expect(activityGroup.getByRole('checkbox')).toHaveCount(2);

    await expect(page.getByRole('link', { name: 'Mer om aktiviteter', exact: true })).toBeVisible();
  });

  test('evaluates lodash condition in panel conditional', async ({ page }) => {
    await visitForm(page, '/fyllut/formsteppercheckcondition/diversedata?sub=paper');
    await showAllSteps(page);

    await expect(page.getByRole('link', { name: 'Viktige data', exact: true })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'World', exact: true })).toHaveCount(0);

    await page.getByRole('textbox', { name: 'Startdato (dd.mm.åååå)' }).fill('31.12.1989');
    await nextStep(page);

    await expect(page.getByRole('heading', { name: 'Viktige data' })).toBeVisible();
    await page.getByRole('textbox', { name: 'Hemmelig kodeord' }).fill('hello');
    await nextStep(page);

    await expect(page.getByRole('heading', { name: 'World' })).toBeVisible();
    await expect(page).toHaveURL(/\/fyllut\/formsteppercheckcondition\/world/);

    await expect(page.getByRole('link', { name: 'Viktige data', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'World', exact: true })).toBeVisible();
  });
});
