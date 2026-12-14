import { type ContentSource, isContentSource } from '@navikt/skjemadigitalisering-shared-backend';
import {
  featureUtils,
  type SendinnEnabledSubmissionMethod,
  sendinnSubmissionMethodUtils,
  stringUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { logger } from '../logger';

interface EnvOptions {
  allowEmpty?: boolean;
}

const getNodeEnv = () => process.env.NODE_ENV ?? 'development';

const failConfiguration = (message: string): never => {
  logger.error(message);
  throw new Error(message);
};

const env = (name: string, developmentValue?: string, { allowEmpty = false }: EnvOptions = {}) => {
  const nodeEnv = getNodeEnv();
  const useDevelopmentValue = nodeEnv === 'development' || nodeEnv === 'test';
  const value = process.env[name] ?? (useDevelopmentValue ? developmentValue : undefined);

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

const readSubmissionMethods = (): SendinnEnabledSubmissionMethod[] => {
  const raw = env('SUBMISSION_METHODS', 'paper', { allowEmpty: true });
  const methods: SendinnEnabledSubmissionMethod[] = [];
  for (const method of new Set(featureUtils.splitCommaSeparated(raw))) {
    if (!sendinnSubmissionMethodUtils.isSendinnEnabledSubmissionMethod(method)) {
      return failConfiguration("SUBMISSION_METHODS must contain only 'paper' and/or 'digitalnologin'");
    }
    methods.push(method);
  }
  return methods;
};

const readFyllutEttersendingUrl = (): string => {
  const value = env('FYLLUT_ETTERSENDING_URL', 'https://fyllut-ettersending.intern.dev.nav.no/fyllut-ettersending');
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return failConfiguration('FYLLUT_ETTERSENDING_URL must be an http or https URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return failConfiguration('FYLLUT_ETTERSENDING_URL must be an http or https URL');
  }
  return stringUtils.trimTrailingSlashes(value);
};

export { env, getNodeEnv, readContentSource, readFyllutEttersendingUrl, readSubmissionMethods };
