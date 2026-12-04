import { resolve } from 'node:path';
import { readPlaywrightMode } from './app-config';
import { type ServerConfigFactory, startWorkerEnvironment } from './worker-environment';

const MOCK_ADMIN_TIMEOUT_MS = 10000;

type AppEnvironment = Awaited<ReturnType<typeof startWorkerEnvironment>>;
type AppFixtures = { resetMocks: void; useRouteVariant: (id: string) => Promise<void> };
type AppWorkerFixtures = { appEnvironment: AppEnvironment };

// Structural stand-ins for Playwright's types. See the comment on createAppFixtures.
type Use<T> = (value: T) => Promise<void>;
type WorkerInfo = { parallelIndex: number; workerIndex: number; project: { outputDir: string } };
type RoutablePage = {
  route: (
    url: string,
    handler: (route: { fulfill: (response: { status: number; body: string }) => Promise<void> }) => Promise<void>,
  ) => Promise<unknown>;
};

const restoreRouteVariants = async (adminURL: string) => {
  const response = await fetch(`${adminURL}/api/mock/custom-route-variants`, {
    method: 'DELETE',
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (response.status !== 204) {
    throw new Error(`Could not restore mock variants: HTTP ${response.status}`);
  }
};

const selectRouteVariant = async (adminURL: string, id: string) => {
  const response = await fetch(`${adminURL}/api/mock/custom-route-variants`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id }),
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (response.status !== 204) {
    throw new Error(`Could not select mock variant ${id}: HTTP ${response.status}`);
  }
  const selected = await fetch(`${adminURL}/api/mock/custom-route-variants`, {
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (!selected.ok) throw new Error(`Could not read mock variants: HTTP ${selected.status}`);
  const variants = await selected.json();
  if (!Array.isArray(variants) || !variants.includes(id)) {
    throw new Error(`Mock variant ${id} was not activated`);
  }
};

/**
 * Fixtures that every app suite shares. The app's playwright/fixtures/test.ts passes them to `test.extend`.
 * This file does not import @playwright/test, because the runner fails when the package loads from two places.
 * The app therefore passes Playwright's Page type as the type argument.
 */
const createAppFixtures = <Page extends RoutablePage>({
  app,
  createServerConfig,
}: {
  app: string;
  createServerConfig: ServerConfigFactory;
}) => ({
  appEnvironment: [
    // Playwright reads fixture dependencies from the destructuring pattern, so it must be present.
    // eslint-disable-next-line no-empty-pattern
    async ({}: object, use: Use<AppEnvironment>, workerInfo: WorkerInfo) => {
      const environment = await startWorkerEnvironment({
        repoRoot: resolve(import.meta.dirname, '..'),
        mode: readPlaywrightMode(app),
        logFile: resolve(workerInfo.project.outputDir, '../servers', `worker-${workerInfo.workerIndex}.log`),
        parallelIndex: workerInfo.parallelIndex,
        createServerConfig,
      });
      await use(environment);
      await environment.stop();
    },
    { scope: 'worker' as const, timeout: 240000 },
  ] satisfies [unknown, unknown],
  baseURL: async ({ appEnvironment }: AppWorkerFixtures, use: Use<string>) => {
    await use(appEnvironment.baseURL);
  },
  resetMocks: [
    async ({ appEnvironment }: AppWorkerFixtures, use: Use<void>) => {
      await restoreRouteVariants(appEnvironment.adminURL);
      await use();
    },
    { auto: true },
  ] satisfies [unknown, unknown],
  useRouteVariant: async ({ appEnvironment }: AppWorkerFixtures, use: Use<AppFixtures['useRouteVariant']>) => {
    const selected: string[] = [];
    await use(async (id) => {
      selected.push(id);
      await selectRouteVariant(appEnvironment.adminURL, id);
    });
    await appEnvironment.clearBackendCaches(selected);
  },
  // Tests do not depend on frontend logging, and the backend allows 60 log calls per minute.
  page: async ({ page }: { page: Page }, use: Use<Page>) => {
    await page.route(`**/${app}/api/log/**`, (route) => route.fulfill({ status: 200, body: 'ok' }));
    await use(page);
  },
});

export { createAppFixtures };
export type { AppEnvironment, AppFixtures, AppWorkerFixtures };
