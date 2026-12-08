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
      FORMS_API_URL: `${mockURL}/forms-api`,
      SENDINN_CONTENT_SOURCE: 'latest',
      NORG2_URL: mockURL,
      NAIS_TOKEN_INTROSPECTION_ENDPOINT: `${mockURL}/texas/introspect`,
      NAIS_TOKEN_EXCHANGE_ENDPOINT: `${mockURL}/texas/exchange`,
    }),
    mockHealthPath: '/forms-api/v1/global-translations',
    backendHealthPath: '/sendinn/internal/isReady',
  });

export { createSendinnServerConfig };
