import { createCounterMetric, createMetricsRegistry } from '@navikt/skjemadigitalisering-shared-backend';
import { Histogram } from 'prom-client';
import { logger } from '../logger';

const PAPER_SUBMISSION_SOURCES = ['fyllUt', 'statiskpdf', 'ettersending', 'lospost', 'ingen', '-'] as const;

const createAppMetrics = () => {
  logger.info('Initializing metrics client');

  const register = createMetricsRegistry();

  const paperSubmissionsCounter = createCounterMetric<'source'>(
    { appName: 'fyllut', registry: register },
    {
      metricName: 'paper_submissions_total',
      help: 'Number of generated pdfs for paper submission',
      labelNames: ['source'],
      zeroValues: PAPER_SUBMISSION_SOURCES.map((source) => ({ source })),
    },
  );

  const idportenVerifyTokenDuration = new Histogram({
    name: 'fyllut_idporten_verify_token_seconds',
    help: 'Idporten auth duration',
    labelNames: [],
    buckets: [0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.4, 12.8],
    registers: [register],
  });

  return {
    register,
    paperSubmissionsCounter,
    idportenVerifyTokenDuration,
  };
};

export { createAppMetrics };
