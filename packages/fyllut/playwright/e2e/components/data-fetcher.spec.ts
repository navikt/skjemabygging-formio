import { expect, test } from '../../fixtures/test';
import { visitForm } from '../../helpers/form';

test.describe('Data fetcher', () => {
  test.describe('Rendering', () => {
    test.describe('dataFetcher outside container', () => {
      test('should not render component when data is empty', async ({ readyPage: page, useRouteVariant }) => {
        await useRouteVariant('get-register-data-activities:success-empty');
        const activities = page.waitForRequest((request) =>
          new URL(request.url()).pathname.endsWith('/fyllut/api/register-data/activities'),
        );
        await visitForm(page, '/fyllut/datafetchertest/arbeidsrettetaktivitet?sub=digital');
        await activities;
        await expect(page.getByText('Ingen aktiviteter ble hentet', { exact: true })).toBeVisible();
        await expect(page.getByRole('group', { name: 'Aktivitetsvelger' })).toHaveCount(0);
      });
    });
  });
});
