import { createCounterMetric, type MetricServiceConfig } from '../metrics/metricService';
import { NOLOGIN_CAPTCHA_FAILURE_REASON } from './nologinCaptchaFailure';

const createNologinCaptchaMetrics = (config?: MetricServiceConfig) => ({
  requests: createCounterMetric(config, {
    metricName: 'nologin_captcha_requests_total',
    help: 'Number of nologin captcha requests',
  }),
  failures: createCounterMetric(config, {
    metricName: 'nologin_captcha_failures_total',
    help: 'Number of nologin captcha requests which failed',
    labelNames: ['reason'] as const,
    zeroValues: Object.values(NOLOGIN_CAPTCHA_FAILURE_REASON).map((reason) => ({ reason })),
  }),
});

export { createNologinCaptchaMetrics };
