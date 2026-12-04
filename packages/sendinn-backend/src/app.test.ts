import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import request from 'supertest';
import { createApp } from './app';

const { getDecoratorMock, getGlobalTranslationsMock, getSupportedNavUnitsMock } = vi.hoisted(() => ({
  getDecoratorMock: vi.fn(),
  getGlobalTranslationsMock: vi.fn(),
  getSupportedNavUnitsMock: vi.fn(),
}));

vi.mock('./services', async () => {
  const { Registry } = await import('prom-client');
  return {
    decorator: { getDecorator: getDecoratorMock },
    idportenAuth: { authenticate: vi.fn() },
    metricsRegister: new Registry(),
    contentService: { getGlobalTranslations: getGlobalTranslationsMock },
    navUnitService: { getSupportedNavUnits: getSupportedNavUnitsMock },
  };
});

describe('sendinn-backend app', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getDecoratorMock.mockResolvedValue({ DECORATOR_HEADER: '<header>decorator</header>' });
  });

  describe('index.html', () => {
    it('tells search engines not to index the page', async () => {
      const response = await request(createApp()).get('/sendinn/lospost').expect(200);

      expect(response.header['x-robots-tag']).toBe('noindex');
    });

    it.each([
      ['/sendinn/nav123456', 'nb'],
      ['/sendinn/nav123456?lang=en', 'en'],
      ['/sendinn/nav123456?lang=nn-NO', 'nn'],
      ['/sendinn/nav123456?lang=pl', 'nb'],
      ['/sendinn/nav123456/innsender', 'nb'],
      ['/sendinn/nav123456/vedlegg?filter=N1&filter=N2', 'nb'],
      ['/sendinn/nav123456/oppsummering?lang=en&filter=N1', 'en'],
      ['/sendinn/nav123456/ukjent', 'nb'],
    ])('renders the decorator for %s in %s', async (url, language) => {
      await request(createApp()).get(url).expect(200);

      expect(getDecoratorMock).toHaveBeenCalledWith(expect.objectContaining({ language }));
    });

    it.each(['/sendinn/api/unknown', '/sendinn/internal/unknown', '/sendinn/assets/missing.js'])(
      'does not render the index for %s',
      async (url) => {
        await request(createApp()).get(url).expect(404);

        expect(getDecoratorMock).not.toHaveBeenCalled();
      },
    );
  });

  describe('api', () => {
    it('serves Nav units through the composed shared service without accepting client lookup parameters', async () => {
      const units = [{ enhetNr: '0101', navn: 'Nav Test', type: 'LOKAL' }];
      getSupportedNavUnitsMock.mockResolvedValue(units);
      const response = await request(createApp()).get('/sendinn/api/nav-units?unitTypes=HMS').expect(200);
      expect(response.body).toEqual(units);
      expect(response.headers['cache-control']).toBe('no-store');
      expect(getSupportedNavUnitsMock).toHaveBeenCalledWith();
    });

    it('preserves a correlated Nav unit dependency failure and recovers without an empty-success fallback', async () => {
      getSupportedNavUnitsMock.mockRejectedValueOnce(
        new ResponseError('SERVICE_UNAVAILABLE', 'Nav unit service unavailable', 'nav-unit-upstream'),
      );
      const response = await request(createApp()).get('/sendinn/api/nav-units').expect(503);
      expect(response.body).toMatchObject({ errorCode: 'SERVICE_UNAVAILABLE', correlationId: 'nav-unit-upstream' });
      expect(response.headers['x-correlation-id']).toBe('nav-unit-upstream');
      getSupportedNavUnitsMock.mockResolvedValue([]);
      expect((await request(createApp()).get('/sendinn/api/nav-units').expect(200)).body).toEqual([]);
    });

    it('returns frontend-safe config', async () => {
      const response = await request(createApp()).get('/sendinn/api/config').expect(200);

      expect(response.body).toEqual({
        FEATURE_TOGGLES: {},
        featureToggles: {},
        isDevelopment: false,
        isProdGcp: false,
        loggerConfig: { enabled: true, logLevel: 'info', browserOnly: false },
      });
    });

    it('rejects unsupported languages with 400', async () => {
      await request(createApp()).get('/sendinn/api/global-translations/se').expect(400);
      expect(getGlobalTranslationsMock).not.toHaveBeenCalled();
    });

    it('accepts frontend log entries', async () => {
      await request(createApp()).post('/sendinn/api/log/info').send({ message: 'hello' }).expect(200);
    });

    // Runs last in this block: the log limiter belongs to the shared api router and keeps its count between tests
    it('rate limits frontend log entries', async () => {
      const app = createApp();
      const responses = await Promise.all(
        Array.from({ length: 61 }, () => request(app).post('/sendinn/api/log/info').send({ message: 'hello' })),
      );
      expect(responses.some((response) => response.status === 429)).toBe(true);
    });
  });

  describe('internal', () => {
    it.each(['/sendinn/internal/isAlive', '/sendinn/internal/isReady'])('%s returns 200', async (url) => {
      await request(createApp()).get(url).expect(200);
    });

    it('exposes metrics', async () => {
      const response = await request(createApp()).get('/sendinn/internal/metrics').expect(200);
      expect(response.header['content-type']).toMatch(/text\/plain/);
    });
  });
});
