import { defineConfig, devices } from '@playwright/test';
import { createPlaywrightAppConfig } from '../../playwright/app-config';

const config = createPlaywrightAppConfig({ app: 'fyllut', configDir: import.meta.dirname, ciWorkers: 7 });

export default defineConfig({
  ...config,
  use: {
    ...devices['Desktop Chrome'],
    testIdAttribute: 'data-cy',
    viewport: { width: 1280, height: 1000 },
    reducedMotion: 'reduce',
    trace: process.env.CI ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
