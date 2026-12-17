import { expect, type Page } from '@test';

// Theme state is exposed via the document root and Aksel's Theme wrapper classes, which carry no ARIA role.
const expectTheme = async (page: Page, theme: 'light' | 'dark') => {
  const opposite = theme === 'dark' ? 'light' : 'dark';
  await expect(page.locator('html')).toHaveClass(new RegExp(`\\b${theme}\\b`));
  await expect(page.locator('html')).not.toHaveClass(new RegExp(`\\b${opposite}\\b`));
  await expect(page.locator('.aksel-theme')).toHaveClass(new RegExp(`\\b${theme}\\b`));
};

export { expectTheme };
