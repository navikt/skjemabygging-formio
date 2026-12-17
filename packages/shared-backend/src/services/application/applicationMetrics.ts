import { createDurationMetric, createHistogramMetric, type MetricServiceConfig } from '../metrics/metricService';

const UPLOAD_FILE_SIZE_BUCKETS = [
  64 * 1024,
  128 * 1024,
  256 * 1024,
  512 * 1024,
  1024 * 1024,
  2 * 1024 * 1024,
  5 * 1024 * 1024,
  10 * 1024 * 1024,
  20 * 1024 * 1024,
  50 * 1024 * 1024,
  100 * 1024 * 1024,
  150 * 1024 * 1024,
];

const UPLOAD_DURATION_BUCKETS = [0.25, 0.5, 1.0, 2.0, 4.0, 8.0, 16.0, 32.0, 64.0, 128.0];

const createApplicationMetrics = (config?: MetricServiceConfig) => ({
  uploadFileSize: createHistogramMetric<'type' | 'error'>(config, {
    metricName: 'innsending_api_upload_file_size_bytes',
    help: 'Size of files uploaded to innsending-api in bytes',
    labelNames: ['type', 'error'],
    buckets: UPLOAD_FILE_SIZE_BUCKETS,
    zeroValues: [
      { type: 'nologin', error: 'false' },
      { type: 'nologin', error: 'true' },
      { type: 'digital', error: 'false' },
      { type: 'digital', error: 'true' },
    ],
  }),
  uploadDuration: createDurationMetric<'type'>(config, {
    metricName: 'innsending_api_upload_duration_seconds',
    help: 'Duration of file uploads to innsending-api in seconds',
    labelNames: ['type'],
    buckets: UPLOAD_DURATION_BUCKETS,
    zeroValues: [{ type: 'nologin' }, { type: 'digital' }],
  }),
});

export { createApplicationMetrics };
