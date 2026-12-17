import { createCounterMetric, type MetricServiceConfig } from '../metrics/metricService';

const PAPER_SUBMISSION_SOURCES = ['ettersending'] as const;

const createSendinnCoverPageMetrics = (config?: MetricServiceConfig) => ({
  paperSubmissions: createCounterMetric<'source'>(config, {
    metricName: 'paper_submissions_total',
    help: 'Number of generated pdfs for paper submission',
    labelNames: ['source'],
    zeroValues: PAPER_SUBMISSION_SOURCES.map((source) => ({ source })),
  }),
});

export { createSendinnCoverPageMetrics };
