import { expect, test } from '@test';
import { expectTheme } from '../../helpers/theme';

test.describe('Theme', () => {
  test.beforeEach(async ({ signIn }) => {
    await signIn();
  });

  test('defaults to light, applies dark from URL or localStorage, and lets URL override localStorage', async ({
    page,
  }) => {
    await page.goto('/sendinn/lospost');
    await expect(page.getByRole('heading', { level: 1, name: 'Send dokumenter til Nav' })).toBeVisible();
    await expectTheme(page, 'light');

    await page.goto('/sendinn/lospost?theme=dark');
    await expect(page.getByRole('heading', { level: 1, name: 'Send dokumenter til Nav' })).toBeVisible();
    await expectTheme(page, 'dark');

    await page.addInitScript(() => localStorage.setItem('fyllut-theme', 'dark'));
    await page.goto('/sendinn/lospost');
    await expect(page.getByRole('heading', { level: 1, name: 'Send dokumenter til Nav' })).toBeVisible();
    await expectTheme(page, 'dark');

    await page.goto('/sendinn/lospost?theme=light');
    await expect(page.getByRole('heading', { level: 1, name: 'Send dokumenter til Nav' })).toBeVisible();
    await expectTheme(page, 'light');
  });
});
