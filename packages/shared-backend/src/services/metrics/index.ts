export { createCounterMetric, createDurationMetric, createHistogramMetric } from './metricService';
export type {
  CounterMetric,
  DurationMetric,
  DurationMetricTimer,
  HistogramMetric,
  MetricLabels,
  MetricServiceConfig,
} from './metricService';
export { createMetricsRegistry } from './prometheusMetrics';
export type { PrometheusMetricsConfig } from './prometheusMetrics';
