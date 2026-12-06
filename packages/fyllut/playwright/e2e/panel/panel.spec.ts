import { expect, test } from '../../fixtures/test';
import { visitForm } from '../../helpers/form';

test.describe('Panel', () => {
  test.describe('display', () => {
    test('renders panel title as a heading and allows interacting with child components', async ({ page }) => {
      await visitForm(page, '/fyllut/panel/oversiktsside?sub=paper');

      await expect(page.getByRole('heading', { level: 2, name: 'Oversiktsside', exact: true })).toBeVisible();

      const input = page.getByRole('textbox', { name: 'Tekstfelt', exact: true });
      await expect(input).toBeVisible();
      await input.fill('Tekst i panel');
      await expect(input).toHaveValue('Tekst i panel');
    });
  });

  test.describe('translation', () => {
    test('translates panel title and child labels', async ({ page }) => {
      await visitForm(page, '/fyllut/panel/oversiktsside?sub=paper&lang=en');

      await expect(page.getByRole('heading', { level: 2, name: 'Oversiktsside (en)', exact: true })).toBeVisible();
      await expect(page.getByRole('textbox', { name: 'Tekstfelt (en)', exact: true })).toBeVisible();
    });
  });
});
