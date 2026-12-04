import { defineConfig, devices } from '@playwright/test';
import { createPlaywrightAppConfig } from '../../bin/playwright-app-config.mjs';

const config = createPlaywrightAppConfig({ app: 'sendinn', configDir: import.meta.dirname });

export default defineConfig({
  ...config,
  use: {
    ...devices['Desktop Chrome'],
    testIdAttribute: 'data-cy',
    viewport: { width: 1280, height: 1000 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
