import { expect, test } from '../../fixtures/test';
import { visitForm } from '../../helpers/form';

test.describe('Accordion', () => {
  test.describe('Display', () => {
    test('opens default-open items, expands closed items on click, and renders formatted content and links', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/accordion/visning?sub=paper');

      await expect(page.getByRole('button', { name: 'Åpen seksjon', exact: true })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
      await expect(page.getByText('Innhold i åpen seksjon', { exact: true })).toBeVisible();

      const closedButton = page.getByRole('button', { name: 'Lukket seksjon', exact: true });
      const closedContent = page.getByText('Innhold i lukket seksjon', { exact: true });
      await expect(closedButton).toHaveAttribute('aria-expanded', 'false');
      await expect(closedContent).toBeHidden();
      await closedButton.click();
      await expect(closedButton).toHaveAttribute('aria-expanded', 'true');
      await expect(closedContent).toBeVisible();

      const formattedButton = page.getByRole('button', { name: 'Formatert seksjon', exact: true });
      await expect(formattedButton).toHaveAttribute('aria-expanded', 'false');
      await formattedButton.click();
      await expect(page.getByText('Uthevet tekst', { exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: 'Lenke til Nav', exact: true })).toHaveAttribute(
        'href',
        'https://www.nav.no/',
      );
    });
  });

  test.describe('Translation', () => {
    test('translates section titles and content', async ({ page }) => {
      await visitForm(page, '/fyllut/accordion/visning?sub=paper&lang=en');

      await expect(page.getByRole('button', { name: 'Åpen seksjon (en)', exact: true })).toBeVisible();
      await expect(page.getByText('Innhold i åpen seksjon (en)', { exact: true })).toBeVisible();

      await page.getByRole('button', { name: 'Lukket seksjon (en)', exact: true }).click();
      await expect(page.getByText('Innhold i lukket seksjon (en)', { exact: true })).toBeVisible();
    });
  });
});
