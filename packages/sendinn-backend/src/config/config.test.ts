// Preload shared-backend while the file is collected, which has no timeout.
// In tests, tsconfig paths resolve it to source, so the first dynamic import of
// ./config would otherwise transform shared-backend and shared-domain inside the
// first test's 5 s timeout. That exceeds the limit in the CPU-bound coverage job.
// vi.resetModules() re-evaluates modules but keeps the transform cache.
import '@navikt/skjemadigitalisering-shared-backend';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('dotenv', () => ({ default: { config: vi.fn() } }));
vi.mock('../logger', () => ({ logger: { error: vi.fn() } }));

describe('Sendinn configuration', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('NAIS_CLUSTER_NAME', 'dev-gcp');
    vi.stubEnv('MOCKS_ENABLED', undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(['published', 'latest'])('accepts the explicit %s source', async (source) => {
    vi.stubEnv('SENDINN_CONTENT_SOURCE', source);
    const { config } = await import('./config');

    expect(config.contentSource).toBe(source);
  });

  it.each(['development', 'test'])('defaults to latest in %s when the source is missing', async (nodeEnv) => {
    vi.stubEnv('NODE_ENV', nodeEnv);
    vi.stubEnv('SENDINN_CONTENT_SOURCE', undefined);

    const { config } = await import('./config');

    expect(config.contentSource).toBe('latest');
  });

  it('requires an explicit source outside development and test', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('FORMS_API_URL', 'https://forms-api.example.com');
    vi.stubEnv('NORG2_URL', 'https://norg2.example.com');
    vi.stubEnv('SENDINN_CONTENT_SOURCE', undefined);

    await expect(import('./config')).rejects.toThrow('Missing required environment variable: SENDINN_CONTENT_SOURCE');
  });

  it.each(['', 'static', 'LATEST'])('rejects empty or unknown source %s', async (source) => {
    vi.stubEnv('SENDINN_CONTENT_SOURCE', source);

    await expect(import('./config')).rejects.toThrow(/SENDINN_CONTENT_SOURCE/);
  });

  it('rejects latest content in the production cluster', async () => {
    vi.stubEnv('NAIS_CLUSTER_NAME', 'prod-gcp');
    vi.stubEnv('SENDINN_CONTENT_SOURCE', 'latest');

    await expect(import('./config')).rejects.toThrow("SENDINN_CONTENT_SOURCE must be 'published' in prod-gcp");
  });

  it('accepts published content in the production cluster', async () => {
    vi.stubEnv('NAIS_CLUSTER_NAME', 'prod-gcp');
    vi.stubEnv('SENDINN_CONTENT_SOURCE', 'published');

    await expect(import('./config')).resolves.toMatchObject({ config: { contentSource: 'published' } });
  });

  it.each(['development', 'test', 'production'])(
    'gates pre-generated proxy tokens to development (%s)',
    async (nodeEnv) => {
      Object.entries({
        NODE_ENV: nodeEnv,
        SENDINN_CONTENT_SOURCE: 'published',
        FORMS_API_URL: 'https://forms-api.example.com',
        NORG2_URL: 'https://norg2.example.com',
        SKJEMABYGGING_PROXY_URL: 'https://proxy.example.com',
        SKJEMABYGGING_PROXY_CLIENT_ID: 'test-proxy',
        SKJEMABYGGING_PROXY_M2M_ACCESS_TOKEN: 'local-generator-token',
        NAIS_TOKEN_INTROSPECTION_ENDPOINT: 'https://texas.example.com/introspect',
        NAIS_TOKEN_EXCHANGE_ENDPOINT: 'https://texas.example.com/exchange',
        NAIS_TOKEN_ENDPOINT: 'https://texas.example.com/token',
        INNSENDING_API_AUDIENCE: 'test-audience',
        SENDINN_JOURNEYS: '',
        SEND_INN_FRONTEND_URL: 'https://send-inn-frontend.example.com/sendinn-dokumenter',
        FYLLUT_ETTERSENDING_URL: 'https://fyllut-ettersending.example.com/fyllut-ettersending',
      }).forEach(([name, value]) => vi.stubEnv(name, value));

      const { config } = await import('./config');

      expect(config.skjemabyggingProxyDevToken).toBe(nodeEnv === 'development' ? 'local-generator-token' : undefined);
    },
  );

  it('ignores pre-generated proxy tokens when development runs against mocks', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('MOCKS_ENABLED', 'true');
    vi.stubEnv('SKJEMABYGGING_PROXY_M2M_ACCESS_TOKEN', 'local-generator-token');

    const { config } = await import('./config');

    expect(config.skjemabyggingProxyDevToken).toBeUndefined();
  });

  it.each([
    ['', []],
    ['task', ['task']],
    ['task, standalone, task', ['task', 'standalone']],
  ])('parses SENDINN_JOURNEYS=%j as %j', async (value, expected) => {
    vi.stubEnv('SENDINN_JOURNEYS', value);
    const { config } = await import('./config');

    expect(config.journeys).toEqual(expected);
  });

  it.each(['form', 'Task'])('rejects unknown SENDINN_JOURNEYS %j', async (value) => {
    vi.stubEnv('SENDINN_JOURNEYS', value);

    await expect(import('./config')).rejects.toThrow(/SENDINN_JOURNEYS/);
  });

  it('requires SENDINN_JOURNEYS outside development and test', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('FORMS_API_URL', 'https://forms-api.example.com');
    vi.stubEnv('NORG2_URL', 'https://norg2.example.com');
    vi.stubEnv('SENDINN_CONTENT_SOURCE', 'published');
    vi.stubEnv('SENDINN_JOURNEYS', undefined);

    await expect(import('./config')).rejects.toThrow('Missing required environment variable: SENDINN_JOURNEYS');
  });

  it('normalizes trailing slashes on SEND_INN_FRONTEND_URL and rejects non-http URLs', async () => {
    vi.stubEnv('SEND_INN_FRONTEND_URL', 'https://www.nav.no/sendinn-dokumenter///');
    const { config } = await import('./config');
    expect(config.sendInnFrontendUrl).toBe('https://www.nav.no/sendinn-dokumenter');

    vi.resetModules();
    vi.stubEnv('SEND_INN_FRONTEND_URL', 'javascript:alert(1)');
    await expect(import('./config')).rejects.toThrow(/SEND_INN_FRONTEND_URL/);
  });
});
