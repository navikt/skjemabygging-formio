import { expect, skipUnlessBuilt, test } from '@test';
import { submissionId } from '../../helpers/test-data';

const sendInnFrontendUrl = 'https://send-inn-frontend.test/sendinn-dokumenter';
const fyllutEttersendingUrl = 'https://fyllut-ettersending.test/fyllut-ettersending';
const query = '?lang=en&source=varsel';

const redirects = [
  { url: `/sendinn/${submissionId}`, location: `${sendInnFrontendUrl}/${submissionId}` },
  { url: `/sendinn/nn/${submissionId}`, location: `${sendInnFrontendUrl}/nn/${submissionId}` },
  { url: `/sendinn/ettersending/${submissionId}`, location: `${sendInnFrontendUrl}/ettersending/${submissionId}` },
  {
    url: `/sendinn/dokumentinnsending/${submissionId}`,
    location: `${sendInnFrontendUrl}/dokumentinnsending/${submissionId}`,
  },
  { url: '/sendinn/lospost', location: `${fyllutEttersendingUrl}/lospost` },
];

test.describe('Legacy redirects', () => {
  test.beforeEach(() => skipUnlessBuilt());

  for (const { url, location } of redirects) {
    test(`redirects ${url} without sign-in and keeps the query`, async ({ request }) => {
      const response = await request.get(url, { maxRedirects: 0 });
      expect(response.status()).toBe(307);
      expect(response.headers().location).toBe(location);

      const responseWithQuery = await request.get(`${url}${query}`, { maxRedirects: 0 });
      expect(responseWithQuery.status()).toBe(307);
      expect(responseWithQuery.headers().location).toBe(`${location}${query}`);
    });
  }

  test('redirects a form with a task to send-inn-frontend until the journey is released', async ({ request }) => {
    const response = await request.get(`/sendinn/nav123456?innsendingsId=${submissionId}&lang=nn`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(
      `${sendInnFrontendUrl}/${submissionId}?innsendingsId=${submissionId}&lang=nn`,
    );
  });
});
