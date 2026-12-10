import { expect, test } from '@test';
import { documentRoot } from '../../helpers/document';
import { selectDecoratorLanguage } from '../../helpers/language';

const isFormRequest = (responseUrl: string, lang: string) => {
  const url = new URL(responseUrl);
  return url.pathname === '/sendinn/api/forms/formloading' && url.searchParams.get('lang') === lang;
};

test.describe('Paper form loading', () => {
  test('loads the canonical form from the backend with the normalized filter without sending sub', async ({ page }) => {
    let releaseLoading: () => void = () => {};
    const loading = new Promise<void>((resolve) => {
      releaseLoading = resolve;
    });
    await page.route('**/sendinn/api/forms/formloading?*', async (route) => {
      await loading;
      await route.continue();
    });
    const requested = page.waitForRequest((request) => request.url().includes('/sendinn/api/forms/formloading?'));
    const loaded = page.waitForResponse((response) => response.url().includes('/sendinn/api/forms/formloading?'));
    await page.goto('/sendinn/formloading?sub=paper&filter=%20N2,N1%20&filter=N2&lang=en');
    await requested;
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Submit additional documentation for Sendinn form loading (en)',
        exact: true,
      }),
    ).toHaveCount(0);
    releaseLoading();
    const response = await loaded;
    expect(response.status()).toBe(200);
    expect(new URL(response.url()).searchParams.getAll('filter')).toEqual(['N2', 'N1', 'N2']);
    expect(new URL(response.url()).searchParams.has('sub')).toBe(false);
    const result = await response.json();
    expect(result).toMatchObject({
      language: 'en',
      languages: ['nb', 'en'],
      attachmentFilter: ['N2', 'N1', 'N2'],
      form: { path: 'formloading', publishedLanguages: ['en'], properties: { submissionTypes: ['PAPER'] } },
      translations: { 'First document': { en: 'First document (en)' } },
    });
    expect(JSON.stringify(result.form.components)).not.toContain('applicationOnly');
    expect(result.form.components.at(-1).components[0].components).toMatchObject([
      { key: 'sendinnAttachment1', components: [{ key: 'firstDocument' }] },
      { key: 'sendinnAttachment2', components: [{ key: 'secondDocument' }] },
    ]);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Submit additional documentation for Sendinn form loading (en)',
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);
  });

  test('shows the shared unavailable page for a missing form', async ({ page }) => {
    await page.goto('/sendinn/missingform');
    await expect(page.getByRole('heading', { level: 1, name: 'Beklager, fant ikke siden' })).toBeFocused();
  });

  test('shows method unavailable when sub=paper is requested on a paper-disabled form', async ({
    page,
    mockEndpoint,
  }) => {
    await mockEndpoint('formsApi.form', 'paper-disabled');
    await page.goto('/sendinn/formloading?sub=paper');
    await expect(page.getByRole('heading', { level: 1, name: 'Innsendingsmåten er ikke tilgjengelig' })).toBeFocused();
  });

  test('keeps a correlated upstream outage distinct from unavailable and recovers on reload', async ({
    page,
    mockEndpoint,
  }) => {
    await mockEndpoint('formsApi.form', 'unavailable');
    await page.goto('/sendinn/formloading');
    await expect(page.getByRole('heading', { level: 1, name: 'Beklager, det oppsto en feil' })).toBeFocused();
    await expect(page.getByText('sendinn-form-upstream-error', { exact: false })).toBeVisible();
    await mockEndpoint('formsApi.form', 'default');
    await page.reload();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Ettersend dokumentasjon til Sendinn form loading', exact: true }),
    ).toBeVisible();
  });

  test('keeps an unknown nonempty filter empty and exposes no completion action', async ({ page }) => {
    await page.goto('/sendinn/formloading?filter=unknown');
    await expect(
      page.getByText('Ingen dokumenter passer med denne lenken. Gå tilbake og kontroller lenken du brukte.'),
    ).toBeVisible();
    await expect(page.getByRole('textbox')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Last ned|Send inn/ })).toHaveCount(0);
  });

  test('reloads in the selected published language without dropping the attachment filter', async ({ page }) => {
    await page.goto('/sendinn/formloading?filter=N2');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Ettersend dokumentasjon til Sendinn form loading', exact: true }),
    ).toBeVisible();
    const reloaded = page.waitForResponse((response) => {
      const url = new URL(response.url());
      return url.pathname === '/sendinn/api/forms/formloading' && url.searchParams.get('lang') === 'en';
    });
    await selectDecoratorLanguage(page, 'en');
    expect((await (await reloaded).json()).attachmentFilter).toEqual(['N2']);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Submit additional documentation for Sendinn form loading (en)',
        exact: true,
      }),
    ).toBeVisible();
    await expect(documentRoot(page)).toHaveAttribute('lang', 'en');
    await expect(page).toHaveURL(
      (url) => url.searchParams.get('filter') === 'N2' && url.searchParams.get('lang') === 'en',
    );
  });

  test('uses Bokmål for a language that is not published for the form', async ({ page }) => {
    await page.goto('/sendinn/formloading?lang=nn');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Ettersend dokumentasjon til Sendinn form loading', exact: true }),
    ).toBeVisible();
    await expect(documentRoot(page)).toHaveAttribute('lang', 'nb');
  });

  test('uses the existing session-expired recovery if the form request loses its session', async ({ page }) => {
    await page.route('**/sendinn/api/forms/formloading?*', (route) => route.fulfill({ status: 401 }));
    await page.goto('/sendinn/formloading?filter=N2');
    await expect(page.getByRole('heading', { name: 'Du er logget ut' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Logg inn på nytt' })).toHaveAttribute(
      'href',
      `/sendinn/oauth2/login?redirect=${encodeURIComponent('/sendinn/formloading?filter=N2')}`,
    );
  });

  test('loads the revision from the URL and keeps it when the language changes', async ({ page, mockEndpoint }) => {
    await mockEndpoint('formsApi.form', 'revision');
    const loaded = page.waitForResponse((response) => isFormRequest(response.url(), 'nb'));
    await page.goto('/sendinn/formloading?revision=7');
    const response = await loaded;
    expect(new URL(response.url()).searchParams.get('revision')).toBe('7');
    expect((await response.json()).form.revision).toBe(7);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Ettersend dokumentasjon til Sendinn form loading revision 7' }),
    ).toBeVisible();
    await expect(page).toHaveURL((url) => url.searchParams.get('revision') === '7');

    const reloaded = page.waitForResponse((response) => isFormRequest(response.url(), 'en'));
    await selectDecoratorLanguage(page, 'en');
    expect(new URL((await reloaded).url()).searchParams.get('revision')).toBe('7');
    await expect(page.getByRole('heading', { level: 1, name: /Sendinn form loading revision 7/ })).toBeVisible();
    await expect(page).toHaveURL(
      (url) => url.searchParams.get('revision') === '7' && url.searchParams.get('lang') === 'en',
    );
  });

  test('ignores an invalid revision and loads the current form', async ({ page }) => {
    const loaded = page.waitForResponse((response) => response.url().includes('/sendinn/api/forms/formloading?'));
    await page.goto('/sendinn/formloading?revision=abc');
    expect(new URL((await loaded).url()).searchParams.has('revision')).toBe(false);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Ettersend dokumentasjon til Sendinn form loading', exact: true }),
    ).toBeVisible();
  });
});
