import { test as base, expect, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { createFyllutServerConfig } from '../../../../bin/fyllut-server-config.mjs';
import { readPlaywrightMode } from '../../../../bin/playwright-app-config.mjs';
import { startWorkerEnvironment } from '../../../../bin/playwright-worker-environment.mjs';
import { restoreRouteVariants, useRouteVariant } from '../../../../mocks/mock-client';

type WorkerFixtures = {
  appEnvironment: Awaited<ReturnType<typeof startWorkerEnvironment>>;
};
type Fixtures = {
  resetMocks: void;
  readyPage: Page;
  useRouteVariant: (id: string) => Promise<void>;
};

const test = base.extend<Fixtures, WorkerFixtures>({
  appEnvironment: [
    // Playwright reads fixture dependencies from the destructuring pattern, so it must be present.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, workerInfo) => {
      const environment = await startWorkerEnvironment({
        repoRoot: resolve(import.meta.dirname, '../../../..'),
        mode: readPlaywrightMode('fyllut'),
        logFile: resolve(workerInfo.project.outputDir, '../servers', `worker-${workerInfo.workerIndex}.log`),
        parallelIndex: workerInfo.parallelIndex,
        createServerConfig: createFyllutServerConfig,
      });
      await use(environment);
      await environment.stop();
    },
    { scope: 'worker', timeout: 240000 },
  ],
  baseURL: async ({ appEnvironment }, use) => {
    await use(appEnvironment.baseURL);
  },
  resetMocks: [
    async ({ appEnvironment }, use) => {
      await restoreRouteVariants(appEnvironment.adminURL);
      await use();
    },
    { auto: true },
  ],
  useRouteVariant: async ({ appEnvironment }, use) => {
    const selected: string[] = [];
    await use(async (id) => {
      selected.push(id);
      await useRouteVariant(appEnvironment.adminURL, id);
    });
    await appEnvironment.clearBackendCaches(selected);
  },
  readyPage: async ({ page }, use) => {
    await preparePage(page);
    await use(page);
  },
});

const preparePage = async (page: Page) => {
  await page.route('**/fyllut/api/log*', (route) => route.fulfill({ status: 200, body: 'ok' }));
};

const skipUnlessBuilt = () => {
  test.skip(
    process.env.FYLLUT_PLAYWRIGHT_MODE !== 'built',
    'Requires compiled backend routing; Vite dev serves an SPA fallback.',
  );
};

export { expect, skipUnlessBuilt, test };
