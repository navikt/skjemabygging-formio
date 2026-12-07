import { expect, test, type Page } from '@test';
import { visitForm } from '../../helpers/form';

const waitForActivities = (page: Page) =>
  page.waitForRequest((request) => new URL(request.url()).pathname.endsWith('/fyllut/api/register-data/activities'));

test.describe('DataFetcher', () => {
  test('shows a message instead of the activity picker when there are no activities', async ({
    page,
    mockEndpoint,
  }) => {
    await mockEndpoint('registerData.activities', { json: [] });
    const activities = waitForActivities(page);
    await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
    await activities;
    await expect(page.getByText('Ingen aktiviteter ble hentet', { exact: true })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Aktivitetsvelger' })).toHaveCount(0);
  });

  test('shows an error instead of the activity picker when the activity call fails', async ({ page, mockEndpoint }) => {
    await mockEndpoint('registerData.activities', { status: 500, json: { message: 'Internal server error' } });
    const activities = waitForActivities(page);
    await visitForm(page, '/fyllut/datafetcher/arbeidsrettetaktivitet?sub=digital');
    await activities;
    await expect(page.getByText('Kall for å hente aktiviteter feilet', { exact: true })).toBeVisible();
    await expect(page.getByText('Ingen aktiviteter ble hentet', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'Aktivitetsvelger' })).toHaveCount(0);
  });
});
