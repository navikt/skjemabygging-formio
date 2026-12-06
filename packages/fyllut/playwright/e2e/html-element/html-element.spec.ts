import { expect, test } from '../../fixtures/test';
import { visitForm } from '../../helpers/form';

test.describe('HtmlElement', () => {
  test.describe('Display', () => {
    test('shows form and formPdf content, hides pdf-only content, and expands additional description', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/htmlelement/visning?sub=paper');

      await expect(page.getByText('Innhold i skjema', { exact: true })).toBeVisible();
      await expect(page.getByText('Innhold i skjema og PDF', { exact: true })).toBeVisible();
      await expect(page.getByText('Innhold kun i PDF', { exact: true })).toHaveCount(0);

      await expect(page.getByText('Innhold med tilleggsbeskrivelse', { exact: true })).toBeVisible();
      const additionalDescription = page.getByText('Tilleggsbeskrivelse', { exact: true });
      await expect(additionalDescription).toBeHidden();
      await page.getByRole('button', { name: 'Vis mer', exact: true }).click();
      await expect(additionalDescription).toBeVisible();
    });
  });

  test.describe('Translation', () => {
    test('translates content and additional description', async ({ page }) => {
      await visitForm(page, '/fyllut/htmlelement/visning?sub=paper&lang=en');

      await expect(page.getByText('Innhold i skjema (en)', { exact: true })).toBeVisible();
      await expect(page.getByText('Innhold i skjema og PDF (en)', { exact: true })).toBeVisible();
      await expect(page.getByText('Innhold med tilleggsbeskrivelse (en)', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Vis mer (en)', exact: true }).click();
      await expect(page.getByText('Tilleggsbeskrivelse (en)', { exact: true })).toBeVisible();
    });
  });
});
