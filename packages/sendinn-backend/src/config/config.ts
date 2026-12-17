import { type ContentSource, isContentSource } from '@navikt/skjemadigitalisering-shared-backend';
import {
  featureUtils,
  type ReleasableJourney,
  sendinnEntryUtils,
  stringUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import dotenv from 'dotenv';
import { logger } from '../logger';

if (process.env.NODE_ENV !== 'test') {
  dotenv.config({ quiet: true });
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isDevelopment = nodeEnv === 'development';
const isTest = nodeEnv === 'test';
const isProduction = nodeEnv === 'production';

const failConfiguration = (message: string): never => {
  logger.error(message);
  throw new Error(message);
};

interface EnvOptions {
  allowEmpty?: boolean;
}

const env = (name: string, developmentValue?: string, { allowEmpty = false }: EnvOptions = {}) => {
  const value = process.env[name] ?? (isDevelopment || isTest ? developmentValue : undefined);

  if (value === undefined || (!allowEmpty && !value)) {
    return failConfiguration(`Missing required environment variable: ${name}`);
  }

  return value;
};

const readContentSource = (): ContentSource => {
  const source = env('SENDINN_CONTENT_SOURCE', 'latest');
  if (!isContentSource(source)) {
    return failConfiguration("SENDINN_CONTENT_SOURCE must be 'published' or 'latest'");
  }
  if (process.env.NAIS_CLUSTER_NAME === 'prod-gcp' && source !== 'published') {
    return failConfiguration("SENDINN_CONTENT_SOURCE must be 'published' in prod-gcp");
  }
  return source;
};

const readHttpUrl = (name: string, developmentValue: string): string => {
  const value = env(name, developmentValue);
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return failConfiguration(`${name} must be an http or https URL`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return failConfiguration(`${name} must be an http or https URL`);
  }
  return stringUtils.trimTrailingSlashes(value);
};

const readJourneys = (): ReleasableJourney[] => {
  const raw = env('SENDINN_JOURNEYS', sendinnEntryUtils.releasableJourneys.join(','), { allowEmpty: true });
  const journeys: ReleasableJourney[] = [];
  for (const journey of new Set(featureUtils.splitCommaSeparated(raw))) {
    if (!sendinnEntryUtils.isReleasableJourney(journey)) {
      return failConfiguration(
        `SENDINN_JOURNEYS must contain only ${sendinnEntryUtils.releasableJourneys.map((j) => `'${j}'`).join(', ')}`,
      );
    }
    journeys.push(journey);
  }
  return journeys;
};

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
  journeys: readJourneys(),
  sendInnFrontendUrl: readHttpUrl('SEND_INN_FRONTEND_URL', 'https://www.intern.dev.nav.no/sendinn-dokumenter'),
  fyllutEttersendingUrl: readHttpUrl(
    'FYLLUT_ETTERSENDING_URL',
    'https://fyllut-ettersending.intern.dev.nav.no/fyllut-ettersending',
  ),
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
