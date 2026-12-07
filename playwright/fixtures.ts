import { dirname, relative, resolve, sep } from 'node:path';
import type { EndpointId } from '../mocks/server/endpoints/endpointIds';
import type { MockResponse, RecordedRequest } from '../mocks/server/mockTypes';
import { readPlaywrightMode } from './app-config';
import { type MockServer, type ServerConfigFactory, startWorkerEnvironment } from './worker-environment';

const MOCK_ADMIN_TIMEOUT_MS = 10000;

type ExpectMockRequestOptions = {
  /** Match the full request body with `toEqual` instead of the default partial `toMatchObject`. */
  strict?: boolean;
  /** Zero-based index into recorded requests for this endpoint. When omitted, fails if more than one request was made. */
  nth?: number;
  /** Override Playwright's default expect timeout (ms) while waiting for the request to arrive. */
  timeout?: number;
};

type AppEnvironment = Awaited<ReturnType<typeof startWorkerEnvironment>>;
type AppFixtures = {
  resetMocks: void;
  useRouteVariant: (id: string) => Promise<void>;
  mockEndpoint: (endpoint: EndpointId, mock: string | MockResponse) => Promise<void>;
  expectMockRequest: (
    endpoint: EndpointId,
    expectedBody: unknown,
    options?: ExpectMockRequestOptions,
  ) => Promise<RecordedRequest>;
  clearMockRequests: (endpoint?: EndpointId) => Promise<void>;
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
type PlaywrightExpect = {
  (
    actual: unknown,
    message?: string,
  ): {
    toHaveLength: (expected: number) => void;
    toBeLessThanOrEqual: (expected: number) => void;
    toMatchObject: (expected: Record<string, unknown> | unknown[]) => void;
    toEqual: (expected: unknown) => void;
  };
  poll: <T>(
    fn: () => Promise<T> | T,
    options?: { message?: string; timeout?: number },
  ) => {
    toBeGreaterThan: (expected: number) => Promise<void>;
  };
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

const setEndpointMock = async (adminURL: string, endpoint: EndpointId, body: { variant: string } | MockResponse) => {
  const response = await fetch(`${adminURL}/endpoints/${endpoint}`, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (response.status !== 204) {
    const data = (await response.json().catch(() => ({}))) as { message?: string; variants?: string[] };
    const known = data.variants?.length ? ` Known variants: ${data.variants.join(', ')}` : '';
    throw new Error(
      `Could not mock endpoint ${endpoint}: HTTP ${response.status} ${data.message ?? ''}${known}`.trim(),
    );
  }
};

const resetEndpointMock = async (adminURL: string, endpoint: EndpointId) => {
  const response = await fetch(`${adminURL}/endpoints/${endpoint}`, {
    method: 'DELETE',
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (response.status !== 204) throw new Error(`Could not reset endpoint ${endpoint}: HTTP ${response.status}`);
};

const fetchRecordedRequests = async (adminURL: string, endpoint: EndpointId): Promise<RecordedRequest[]> => {
  const response = await fetch(`${adminURL}/requests?endpoint=${encodeURIComponent(endpoint)}`, {
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Could not read recorded requests for ${endpoint}: HTTP ${response.status}`);
  return (await response.json()) as RecordedRequest[];
};

const clearRecordedRequests = async (adminURL: string, endpoint?: EndpointId) => {
  const query = endpoint ? `?endpoint=${encodeURIComponent(endpoint)}` : '';
  const response = await fetch(`${adminURL}/requests${query}`, {
    method: 'DELETE',
    signal: AbortSignal.timeout(MOCK_ADMIN_TIMEOUT_MS),
  });
  if (response.status !== 204) throw new Error(`Could not clear recorded requests: HTTP ${response.status}`);
};

/** The spec folder relative to the test folder, such as `data-fetcher`. */
const toSpecId = ({ file, project }: TestInfo) => relative(project.testDir, dirname(file)).split(sep).join('/');

/**
 * Fixtures that every app suite shares. The app's playwright/fixtures/test.ts passes them to `test.extend`.
 * This file does not import @playwright/test, because the runner fails when the package loads from two places.
 * The app therefore passes Playwright's Page type as the type argument and Playwright's expect as an option.
 */
const createAppFixtures = <Page extends RoutablePage>({
  app,
  mockServer = 'legacy',
  createServerConfig,
  expect,
}: {
  app: string;
  mockServer?: MockServer;
  createServerConfig: ServerConfigFactory;
  expect: PlaywrightExpect;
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
  // Restores seeded forms and drafts and clears endpoint overrides and recorded requests, or restores legacy variants.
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
        throw new Error(`${app} uses the new mock server. Call mockEndpoint instead of useRouteVariant.`);
      }
      selected.push(id);
      await selectRouteVariant(appEnvironment.adminURL, id);
    });
    await appEnvironment.clearBackendCaches(selected);
  },
  /**
   * Overrides a single mock endpoint with a named variant from the spec's mocks.ts, `'default'` to reset,
   * or an inline response object such as `{ status: 500 }`.
   */
  mockEndpoint: async (
    { appEnvironment }: AppWorkerFixtures,
    use: Use<AppFixtures['mockEndpoint']>,
    testInfo: TestInfo,
  ) => {
    await use(async (endpoint, mock) => {
      if (appEnvironment.mockServer !== 'scenario') {
        throw new Error(`${app} uses the legacy mock server. Use useRouteVariant.`);
      }
      if (mock === 'default') {
        await resetEndpointMock(appEnvironment.adminURL, endpoint);
      } else if (typeof mock === 'string') {
        await setEndpointMock(appEnvironment.adminURL, endpoint, { variant: `${toSpecId(testInfo)}/${mock}` });
      } else {
        await setEndpointMock(appEnvironment.adminURL, endpoint, mock);
      }
    });
  },
  /**
   * Waits for an upstream request to the given endpoint and asserts its body.
   * Uses partial matching (`toMatchObject`) by default; pass `{ strict: true }` for `toEqual`.
   * Without `nth`, fails if more than one request is recorded, also when a duplicate arrives later in the test.
   */
  expectMockRequest: async ({ appEnvironment }: AppWorkerFixtures, use: Use<AppFixtures['expectMockRequest']>) => {
    const expectedOnce = new Set<EndpointId>();
    await use(async (endpoint, expectedBody, options) => {
      if (appEnvironment.mockServer !== 'scenario') {
        throw new Error(`${app} uses the legacy mock server. expectMockRequest is not available.`);
      }
      if (options?.nth === undefined) expectedOnce.add(endpoint);
      else expectedOnce.delete(endpoint);
      const targetIndex = options?.nth ?? 0;
      let requests: RecordedRequest[] = [];
      await expect
        .poll(
          async () => {
            requests = await fetchRecordedRequests(appEnvironment.adminURL, endpoint);
            return requests.length;
          },
          {
            timeout: options?.timeout,
            message: `Expected at least ${targetIndex + 1} request(s) to ${endpoint}`,
          },
        )
        .toBeGreaterThan(targetIndex);
      if (options?.nth === undefined) {
        expect(requests, `Expected 1 request to ${endpoint}, got ${requests.length}`).toHaveLength(1);
      }
      const request = requests[targetIndex];
      if (options?.strict || !expectedBody || typeof expectedBody !== 'object') {
        expect(request.body).toEqual(expectedBody);
      } else {
        expect(request.body).toMatchObject(expectedBody as Record<string, unknown> | unknown[]);
      }
      return request;
    });
    // A duplicate can arrive after the assertion passed, for example from a double click.
    // At most one, because clearMockRequests may have emptied the list since.
    for (const endpoint of expectedOnce) {
      const { length } = await fetchRecordedRequests(appEnvironment.adminURL, endpoint);
      expect(length, `Expected at most 1 request to ${endpoint} by the end of the test`).toBeLessThanOrEqual(1);
    }
  },
  /** Clears recorded requests for one endpoint or all endpoints. */
  clearMockRequests: async ({ appEnvironment }: AppWorkerFixtures, use: Use<AppFixtures['clearMockRequests']>) => {
    await use(async (endpoint) => {
      if (appEnvironment.mockServer !== 'scenario') {
        throw new Error(`${app} uses the legacy mock server. clearMockRequests is not available.`);
      }
      await clearRecordedRequests(appEnvironment.adminURL, endpoint);
    });
  },
  // Tests do not depend on frontend logging, and the backend allows 60 log calls per minute.
  page: async ({ page }: { page: Page }, use: Use<Page>) => {
    await page.route(`**/${app}/api/log/**`, (route) => route.fulfill({ status: 200, body: 'ok' }));
    await use(page);
  },
});

export { createAppFixtures };
export type { AppEnvironment, AppFixtures, AppWorkerFixtures, ExpectMockRequestOptions };
