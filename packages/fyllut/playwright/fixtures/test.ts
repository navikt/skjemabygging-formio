import { test as base, expect, type Page } from '@playwright/test';
import { createFyllutServerConfig } from '../../../../bin/fyllut-server-config.mjs';
import { type AppFixtures, type AppWorkerFixtures, createAppFixtures } from '../../../../playwright/fixtures';

const test = base.extend<AppFixtures, AppWorkerFixtures>(
  createAppFixtures<Page>({
    app: 'fyllut',
    mockServer: 'scenario',
    createServerConfig: createFyllutServerConfig,
    expect,
  }),
);

const skipUnlessBuilt = () => {
  test.skip(
    process.env.FYLLUT_PLAYWRIGHT_MODE !== 'built',
    'Requires compiled backend routing; Vite dev serves an SPA fallback.',
  );
};

export * from '@playwright/test';
export { skipUnlessBuilt, test };
