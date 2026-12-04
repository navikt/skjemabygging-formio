import { dirname, relative, resolve, sep } from 'node:path';
import { readPlaywrightMode } from './app-config';
import { type MockServer, type ServerConfigFactory, startWorkerEnvironment } from './worker-environment';

const MOCK_ADMIN_TIMEOUT_MS = 10000;

type AppEnvironment = Awaited<ReturnType<typeof startWorkerEnvironment>>;
type AppFixtures = {
  resetMocks: void;
  useRouteVariant: (id: string) => Promise<void>;
  useScenario: (name: string) => Promise<void>;
};
type AppWorkerFixtures = { appEnvironment: AppEnvironment };

// Structural stand-ins for Playwright's types. See the comment on createAppFixtures.
type Use<T> = (value: T) => Promise<void>;
type WorkerInfo = { parallelIndex: number; workerIndex: number; project: { outputDir: string } };
type TestInfo = { file: string; project: { testDir: string } };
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

const resetScenarioServer = async (adminURL: string) => {
  const response = await fetch(`${adminURL}/reset`, {
    method: 'POST',
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (response.status !== 204) throw new Error(`Could not reset the mock server: HTTP ${response.status}`);
};

const selectScenario = async (adminURL: string, id: string) => {
  const response = await fetch(`${adminURL}/scenario`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id }),
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (response.status !== 204) {
    const { scenarios = [] } = (await response.json().catch(() => ({}))) as { scenarios?: string[] };
    throw new Error(`Could not select mock scenario ${id}: HTTP ${response.status}. Known: ${scenarios.join(', ')}`);
  }
};

/** The spec folder relative to the test folder, such as `components/data-fetcher`. */
const toSpecId = ({ file, project }: TestInfo) => relative(project.testDir, dirname(file)).split(sep).join('/');

/**
 * Fixtures that every app suite shares. The app's playwright/fixtures/test.ts passes them to `test.extend`.
 * This file does not import @playwright/test, because the runner fails when the package loads from two places.
 * The app therefore passes Playwright's Page type as the type argument.
 */
const createAppFixtures = <Page extends RoutablePage>({
  app,
  mockServer = 'legacy',
  createServerConfig,
}: {
  app: string;
  mockServer?: MockServer;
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
        mockServer,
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
  // Clears the scenario, single-endpoint responses and saved drafts, or the route variants on the legacy server.
  resetMocks: [
    async ({ appEnvironment }: AppWorkerFixtures, use: Use<void>) => {
      if (appEnvironment.mockServer === 'scenario') await resetScenarioServer(appEnvironment.adminURL);
      else await restoreRouteVariants(appEnvironment.adminURL);
      await use();
    },
    { auto: true },
  ] satisfies [unknown, unknown],
  useRouteVariant: async ({ appEnvironment }: AppWorkerFixtures, use: Use<AppFixtures['useRouteVariant']>) => {
    const selected: string[] = [];
    await use(async (id) => {
      if (appEnvironment.mockServer === 'scenario') {
        throw new Error(
          `${app} uses mock scenarios. Add a scenario to the spec folder's mocks.ts and call useScenario.`,
        );
      }
      selected.push(id);
      await selectRouteVariant(appEnvironment.adminURL, id);
    });
    await appEnvironment.clearBackendCaches(selected);
  },
  /** Activates a scenario from the mocks.ts next to the spec, for example `useScenario('no-activities')`. */
  useScenario: async (
    { appEnvironment }: AppWorkerFixtures,
    use: Use<AppFixtures['useScenario']>,
    testInfo: TestInfo,
  ) => {
    await use(async (name) => {
      if (appEnvironment.mockServer !== 'scenario') {
        throw new Error(`${app} uses the legacy mock server. Use useRouteVariant.`);
      }
      await selectScenario(appEnvironment.adminURL, `${toSpecId(testInfo)}/${name}`);
    });
  },
  // Tests do not depend on frontend logging, and the backend allows 60 log calls per minute.
  page: async ({ page }: { page: Page }, use: Use<Page>) => {
    await page.route(`**/${app}/api/log/**`, (route) => route.fulfill({ status: 200, body: 'ok' }));
    await use(page);
  },
});

export { createAppFixtures };
export type { AppEnvironment, AppFixtures, AppWorkerFixtures };
