import { expect, test } from '@test';
import { nextStep, visitForm } from '../../helpers/form';
import { expectTheme } from '../../helpers/theme';

test.describe('Theme', () => {
  test('defaults to light and falls back to light for invalid values', async ({ page }) => {
    await visitForm(page, '/fyllut/theme?sub=paper');
    await expectTheme(page, 'light');

    await visitForm(page, '/fyllut/theme?sub=paper&theme=invalid');
    await expectTheme(page, 'light');

    await page.addInitScript(() => localStorage.setItem('fyllut-theme', 'invalid'));
    await visitForm(page, '/fyllut/theme?sub=paper');
    await expectTheme(page, 'light');
  });

  test('applies dark theme from the URL and preserves it across form list links and step navigation', async ({
    page,
  }) => {
    await page.goto('/fyllut?theme=dark');
    await expectTheme(page, 'dark');

    await page.getByRole('link', { name: 'Theme test form' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Theme test form' })).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === '/fyllut/theme' && url.searchParams.get('theme') === 'dark');
    await expectTheme(page, 'dark');

    await page.getByRole('checkbox', { name: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.' }).check();
    await nextStep(page);
    await expect(page.getByRole('textbox', { name: 'Felt på steg 1' })).toBeVisible();
    await expect(page).toHaveURL((url) => url.searchParams.get('theme') === 'dark');
    await expectTheme(page, 'dark');
  });

  test('falls back to localStorage when the URL omits theme and lets the URL override it', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('fyllut-theme', 'dark'));

    await visitForm(page, '/fyllut/theme?sub=paper');
    await expectTheme(page, 'dark');

    await visitForm(page, '/fyllut/theme?sub=paper&theme=light');
    await expectTheme(page, 'light');
  });
});
