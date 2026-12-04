import { createAppServerConfig } from './app-server-config.mjs';

/**
 * @param {{repoRoot: string, ports: number[], mode?: 'dev' | 'built', testMode?: boolean,
 *   mockServer?: 'legacy' | 'scenario'}} options
 */
const createSendinnServerConfig = (options) =>
  createAppServerConfig({
    ...options,
    app: 'sendinn',
    createBackendEnv: (mockURL) => ({
      NO_DECORATOR: 'true',
      FORMS_API_URL: `${mockURL}/forms-api`,
      NAIS_TOKEN_INTROSPECTION_ENDPOINT: `${mockURL}/texas/introspect`,
      NAIS_TOKEN_EXCHANGE_ENDPOINT: `${mockURL}/texas/exchange`,
    }),
    // The collection flag is for @mocks-server. The scenario server rejects unknown flags.
    mockArgs: options.mockServer === 'scenario' ? [] : ['--mock.collections.selected=sendinn-base'],
    mockHealthPath: '/forms-api/v1/published-global-translations/nb',
    backendHealthPath: '/sendinn/internal/isReady',
    // Mock route ids whose responses the backend keeps in memory. See publishedTranslationService.
    routesCachedByBackend: ['get-published-global-translations'],
  });

export { createSendinnServerConfig };
