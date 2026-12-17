import { expect, test } from '@test';
import { submissionId } from '../../helpers/test-data';

test.describe('Entry routing', () => {
  test.beforeEach(async ({ signIn }) => {
    await signIn();
  });

  const journeys = [
    { name: 'form', url: '/sendinn/routing', heading: 'Ettersend dokumentasjon til Sendinn routing' },
    {
      name: 'task',
      url: `/sendinn/oppgave?innsendingsId=${submissionId}`,
      heading: 'Send inn etterspurt dokumentasjon',
    },
  ];

  for (const { name, url, heading } of journeys) {
    test(`shows the ${name} journey`, async ({ page }) => {
      await page.goto(url);
      await expect(page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
      await expect(page).toHaveTitle(heading);
    });
  }

  for (const url of [
    '/sendinn',
    '/sendinn/oppgave',
    '/sendinn/oppgave?innsendingsId=not-a-uuid',
    '/sendinn/nav123456//vedlegg',
    '/sendinn/nav123456?innsendingsId=not-a-uuid',
    '/sendinn/404/',
  ]) {
    test(`moves ${url} to the not found page`, async ({ page }) => {
      await page.goto(url);
      await expect(page).toHaveURL((url) => url.pathname === '/sendinn/404' && url.search === '');
      await expect(page.getByRole('heading', { level: 1, name: 'Beklager, fant ikke siden' })).toBeVisible();
    });
  }

  test('moves an unknown form step to the first step', async ({ page }) => {
    await page.goto('/sendinn/routing/ukjent?filter=R1');
    await expect(page).toHaveURL((url) => url.pathname === '/sendinn/routing/innsender' && url.search === '?filter=R1');
    await expect(
      page.getByRole('radio', { name: 'Person som har fødselsnummer eller d-nummer', exact: true }),
    ).toBeVisible();
  });

  test('keeps only the language parameter when moving to the not found page', async ({ page }) => {
    await page.goto(`/sendinn/nav123456/extra?innsendingsId=${submissionId}&lang=en&sub=digital`);
    await expect(page).toHaveURL((url) => url.pathname === '/sendinn/404' && url.search === '?lang=en');
    await expect(page.getByRole('heading', { level: 1, name: 'Sorry, we could not find the page' })).toBeVisible();
  });

  test('replaces the original URL in the history', async ({ page }) => {
    await page.goto(`/sendinn/oppgave?innsendingsId=${submissionId}`);
    await expect(page.getByRole('heading', { level: 1, name: 'Send inn etterspurt dokumentasjon' })).toBeVisible();
    await page.evaluate(() => {
      window.history.pushState({}, '', '/sendinn/oppgave');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await expect(page).toHaveURL((url) => url.pathname === '/sendinn/404');

    await page.goBack();
    await expect(page).toHaveURL((url) => url.pathname === '/sendinn/oppgave');
    await expect(page.getByRole('heading', { level: 1, name: 'Send inn etterspurt dokumentasjon' })).toBeVisible();
  });
});
