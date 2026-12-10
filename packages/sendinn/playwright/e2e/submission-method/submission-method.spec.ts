import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@test';

const FYLLUT_ETTERSENDING_BASE = 'https://fyllut-ettersending.test/fyllut-ettersending';

test.describe('Submission method selection and release control', () => {
  test('shows method choice without sub, hides switched-off no-login, and starts paper on selection', async ({
    page,
  }) => {
    let formRequests = 0;
    page.on('request', (request) => {
      if (request.url().includes('/sendinn/api/forms/submissionmethodmulti')) formRequests += 1;
    });

    await page.goto('/sendinn/submissionmethodmulti?filter=M1&lang=en');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Submit additional documentation for Multi-method form (en)' }),
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Log in and submit digitally' })).toHaveAttribute(
      'href',
      `${FYLLUT_ETTERSENDING_BASE}/submissionmethodmulti?filter=M1&lang=en`,
    );
    await expect(page.getByRole('link', { name: 'Send by post' })).toBeVisible();
    await expect(page.getByRole('link', { name: /without logging in|Cannot log in/i })).toHaveCount(0);

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);

    await page.getByRole('link', { name: 'Send by post' }).click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === '/sendinn/submissionmethodmulti/innsender' &&
        url.searchParams.get('sub') === 'paper' &&
        url.searchParams.get('filter') === 'M1' &&
        url.searchParams.get('lang') === 'en',
    );
    await expect(page.getByRole('radio', { name: 'Person with a national identity number' })).toBeVisible();
    expect(formRequests).toBe(1);
  });

  test('starts paper directly with sub=paper without showing method choice', async ({ page }) => {
    await page.goto('/sendinn/submissionmethodmulti?sub=paper&filter=M1');
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === '/sendinn/submissionmethodmulti/innsender' &&
        url.searchParams.get('sub') === 'paper' &&
        url.searchParams.get('filter') === 'M1',
    );
    await expect(page.getByRole('link', { name: 'Logg inn og send digitalt' })).toHaveCount(0);
  });

  test('redirects sub=digital and digital-only forms to fyllut-ettersending keeping the query string', async ({
    page,
  }) => {
    await page.route(`${FYLLUT_ETTERSENDING_BASE}/**`, (route) =>
      route.fulfill({ status: 200, contentType: 'text/html', body: '<h1>fyllut-ettersending</h1>' }),
    );

    await page.goto('/sendinn/submissionmethodmulti?sub=digital&filter=M1&lang=en');
    await expect(page).toHaveURL(`${FYLLUT_ETTERSENDING_BASE}/submissionmethodmulti?sub=digital&filter=M1&lang=en`);

    await page.goto('/sendinn/submissionmethoddigitalonly?filter=M1');
    await expect(page).toHaveURL(`${FYLLUT_ETTERSENDING_BASE}/submissionmethoddigitalonly?filter=M1`);
  });

  test('shows method unavailable for disallowed, switched-off, unknown sub, or no enabled methods', async ({
    page,
  }) => {
    for (const url of [
      '/sendinn/submissionmethodmulti?sub=digitalnologin',
      '/sendinn/submissionmethodpaperonly?sub=digital',
      '/sendinn/submissionmethodmulti?sub=unknown',
      '/sendinn/submissionmethodnologinonly',
    ]) {
      await page.goto(url);
      await expect(
        page.getByRole('heading', { level: 1, name: 'Innsendingsmåten er ikke tilgjengelig' }),
      ).toBeFocused();
      await expect(
        page.getByText('Du kan ikke sende inn dokumentasjon på denne måten for dette skjemaet.'),
      ).toBeVisible();
    }

    const axe = await new AxeBuilder({ page }).analyze();
    expect(axe.violations).toEqual([]);

    await page.goto('/sendinn/submissionmethodmulti?sub=unknown&lang=en');
    await expect(page.getByRole('heading', { level: 1, name: 'This submission method is unavailable' })).toBeFocused();
  });

  test('shows not found when the form permits no subsequent submission types', async ({ page }) => {
    await page.goto('/sendinn/submissionmethodnone');
    await expect(page.getByRole('heading', { level: 1, name: 'Beklager, fant ikke siden' })).toBeFocused();
  });
});
