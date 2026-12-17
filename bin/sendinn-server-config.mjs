import { createAppServerConfig } from './app-server-config.mjs';

/**
 * @param {{repoRoot: string, ports: number[], mode?: 'dev' | 'built', testMode?: boolean, mockArgs?: string[]}} options
 */
const createSendinnServerConfig = (options) =>
  createAppServerConfig({
    ...options,
    app: 'sendinn',
    mockServer: 'spec',
    createBackendEnv: (mockURL) => ({
      NO_DECORATOR: 'true',
      MOCKS_ENABLED: 'true',
      FORMS_API_URL: `${mockURL}/forms-api`,
      SENDINN_CONTENT_SOURCE: 'latest',
      // Keeps an entry that requires sign-in for the sign-in tests. The other journeys redirect to the legacy apps.
      SENDINN_JOURNEYS: 'task',
      FYLLUT_ETTERSENDING_URL:
        process.env.FYLLUT_ETTERSENDING_URL ?? 'https://fyllut-ettersending.test/fyllut-ettersending',
      SEND_INN_FRONTEND_URL: 'https://send-inn-frontend.test/sendinn-dokumenter',
      NORG2_URL: mockURL,
      SKJEMABYGGING_PROXY_URL: `${mockURL}/skjemabygging-proxy`,
      SKJEMABYGGING_PROXY_CLIENT_ID: 'mock-proxy',
      NAIS_TOKEN_INTROSPECTION_ENDPOINT: `${mockURL}/texas/introspect`,
      NAIS_TOKEN_EXCHANGE_ENDPOINT: `${mockURL}/texas/exchange`,
      NAIS_TOKEN_ENDPOINT: `${mockURL}/texas/token`,
    }),
    mockHealthPath: '/forms-api/v1/global-translations',
    backendHealthPath: '/sendinn/internal/isReady',
  });

export { createSendinnServerConfig };
