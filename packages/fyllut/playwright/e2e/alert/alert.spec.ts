import { expect, test } from '../../fixtures/test';
import { expectAlert } from '../../helpers/alert';
import { visitForm } from '../../helpers/form';

test.describe('Alert', () => {
  test.describe('Display', () => {
    test('renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts', async ({
      page,
    }) => {
      await visitForm(page, '/fyllut/alert/visning?sub=paper');

      await expectAlert(page, 'Info melding', { variant: 'info' });
      await expectAlert(page, 'Advarsel melding', { variant: 'warning' });
      await expectAlert(page, 'Suksess melding', { variant: 'success' });
      await expectAlert(page, 'Feil melding', { variant: 'error' });
      await expectAlert(page, 'Norsk variant melding', { variant: 'success' });
      await expectAlert(page, 'Inline melding', { variant: 'info' });

      const htmlAlert = await expectAlert(page, 'Varseltittel', { variant: 'info' });
      await expect(htmlAlert.getByRole('heading', { level: 1, name: 'Varseltittel', exact: true })).toBeVisible();
      await expect(htmlAlert.getByRole('link', { name: 'Varsellenke', exact: true })).toHaveAttribute(
        'href',
        'https://www.nav.no/',
      );

      await expect(page.getByText('Kun i PDF', { exact: true })).toHaveCount(0);
    });
  });

  test.describe('Translation', () => {
    test('translates alert content', async ({ page }) => {
      await visitForm(page, '/fyllut/alert/visning?sub=paper&lang=en');

      await expectAlert(page, 'Info melding (en)', { variant: 'info' });
      await expectAlert(page, 'Advarsel melding (en)', { variant: 'warning' });
      await expectAlert(page, 'Suksess melding (en)', { variant: 'success' });
      await expectAlert(page, 'Feil melding (en)', { variant: 'error' });
    });
  });
});
