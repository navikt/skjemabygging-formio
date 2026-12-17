import { createAppMetrics } from './appMetrics';

describe('createAppMetrics', () => {
  it('initializes the static PDF paper submissions counter to zero', async () => {
    const appMetrics = createAppMetrics();

    try {
      expect(await appMetrics.register.metrics()).toContain('fyllut_paper_submissions_total{source="statiskpdf"} 0');
    } finally {
      appMetrics.register.clear();
    }
  });
});
