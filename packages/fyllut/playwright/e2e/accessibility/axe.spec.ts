import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from '../../fixtures/test';
import { showAllSteps, visitForm } from '../../helpers/form';

const expectNoAxeViolations = async (page: Page) => {
  await expect
    .poll(
      () =>
        page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === 'running').length),
      { message: 'Expected page animations to finish before the accessibility scan' },
    )
    .toBe(0);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
};

const steps = [
  { title: 'Penger og konto', key: 'dineOpplysninger' },
  { title: 'Bedrift / organisasjon', key: 'bedriftOrganisasjon' },
  { title: 'Dato og tid', key: 'page4' },
  { title: 'Standard felter', key: 'page5' },
  { title: 'Layout', key: 'page6' },
  { title: 'Data', key: 'page7' },
];

test.describe('Axe: Accessibility testing', () => {
  test.describe('Test on the intro page', () => {
    test('Static intro page', async ({ readyPage: page }) => {
      await visitForm(page, '/fyllut/accessibilityaxe');
      await expect(page.getByText('Axe testing i Cypress')).toBeVisible();
      await expectNoAxeViolations(page);
    });
  });

  test.describe('Simple test for all tabs in one run', () => {
    test('Person', async ({ readyPage: page }) => {
      await visitForm(page, '/fyllut/accessibilityaxe/veiledning?sub=paper');
      await expect(page.getByRole('heading', { name: 'Person', exact: true })).toBeVisible();
      await expectNoAxeViolations(page);
    });

    for (const { title, key } of steps) {
      // Shows all steps because Cypress scanned each step after opening it from the step list.
      test(title, async ({ readyPage: page }) => {
        await visitForm(page, `/fyllut/accessibilityaxe/${key}?sub=paper`);
        await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
        await showAllSteps(page);
        await expectNoAxeViolations(page);
      });
    }
  });
});
