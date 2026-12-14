import dotenv from 'dotenv';
import { env, getNodeEnv, readContentSource, readFyllutEttersendingUrl, readSubmissionMethods } from './envParsers';

if (process.env.NODE_ENV !== 'test') {
  dotenv.config({ quiet: true });
}

const nodeEnv = getNodeEnv();
const isDevelopment = nodeEnv === 'development';
const isTest = nodeEnv === 'test';
const isProduction = nodeEnv === 'production';

const config = {
  port: parseInt(process.env.PORT || '8083'),
  basePath: '/sendinn',
  nodeEnv,
  isDevelopment,
  isProduction,
  isTest,
  naisClusterName: process.env.NAIS_CLUSTER_NAME,
  noDecorator: process.env.NO_DECORATOR === 'true',
  formsApiUrl: env('FORMS_API_URL', 'https://forms-api.intern.dev.nav.no'),
  norg2Url: env('NORG2_URL', 'https://norg2.dev.intern.nav.no'),
  contentSource: readContentSource(),
  submissionMethods: readSubmissionMethods(),
  fyllutEttersendingUrl: readFyllutEttersendingUrl(),
  skjemabyggingProxyUrl: env('SKJEMABYGGING_PROXY_URL', 'https://skjemabygging-proxy.dev-fss-pub.nais.io'),
  skjemabyggingProxyTarget: `api://${env('SKJEMABYGGING_PROXY_CLIENT_ID', '95170319-b4d7-4190-8271-118ed19bafbf')}/.default`,
  // Mock runs ignore a pre-generated token from .env and get the token from the Texas mock instead.
  skjemabyggingProxyDevToken:
    isDevelopment && process.env.MOCKS_ENABLED !== 'true'
      ? process.env.SKJEMABYGGING_PROXY_M2M_ACCESS_TOKEN
      : undefined,
  texas: {
    introspectionEndpoint: env('NAIS_TOKEN_INTROSPECTION_ENDPOINT', 'http://127.0.0.1:3300/texas/introspect'),
    exchangeEndpoint: env('NAIS_TOKEN_EXCHANGE_ENDPOINT', 'http://127.0.0.1:3300/texas/exchange'),
    tokenEndpoint: env('NAIS_TOKEN_ENDPOINT', 'http://127.0.0.1:3300/texas/token'),
  },
  innsendingApi: {
    audience: env('INNSENDING_API_AUDIENCE', 'dev-gcp:team-soknad:innsending-api'),
  },
};

export { config };
