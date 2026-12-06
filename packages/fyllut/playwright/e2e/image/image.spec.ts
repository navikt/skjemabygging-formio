import { expect, test } from '../../fixtures/test';
import { downloadApplication, expectSummaryGroup, nextStep, visitForm } from '../../helpers/form';

test.describe('Image', () => {
  test.describe('Display', () => {
    test('renders images with alt text and description', async ({ page }) => {
      await visitForm(page, '/fyllut/image/visning?sub=paper');

      await expect(page.getByRole('img', { name: 'Test bilde', exact: true })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Halvt bilde', exact: true })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Bilde med tekst', exact: true })).toBeVisible();
      await expect(page.getByText('Bildetekst', { exact: true })).toBeVisible();
    });
  });

  test.describe('Form', () => {
    test('excludes images from validation and summary', async ({ page }) => {
      await visitForm(page, '/fyllut/image?sub=paper');
      await page.getByRole('checkbox', { name: /Jeg bekrefter at jeg vil svare så riktig som jeg kan/ }).check();
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Visning', exact: true })).toBeVisible();
      await page.getByRole('textbox', { name: 'Tekstfelt (valgfritt)', exact: true }).fill('Testverdi');
      await nextStep(page);

      await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
      await expectSummaryGroup(page, 'Visning', [{ label: 'Tekstfelt', value: 'Testverdi' }]);
      await expect(page.getByRole('img', { name: 'Test bilde', exact: true })).toHaveCount(0);
      await expect(page.getByText('Bildetekst', { exact: true })).toHaveCount(0);

      await page.getByRole('button', { name: 'Instruksjoner for innsending', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Skjemaet er ikke sendt ennå', exact: true })).toBeVisible();
      const { formPath, data } = await downloadApplication(page);
      expect(formPath).toBe('image');
      expect(data).toMatchObject({ tekstfelt: 'Testverdi' });
    });
  });

  test.describe('Translation', () => {
    test('translates alt text and description', async ({ page }) => {
      await visitForm(page, '/fyllut/image/visning?sub=paper&lang=en');

      await expect(page.getByRole('img', { name: 'Test bilde (en)', exact: true })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Bilde med tekst (en)', exact: true })).toBeVisible();
      await expect(page.getByText('Bildetekst (en)', { exact: true })).toBeVisible();
    });
  });
});
