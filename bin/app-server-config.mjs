import { resolve } from 'node:path';

/**
 * The mock, backend and frontend ports. The legacy mock server also needs a port for its admin API.
 * @param {'legacy' | 'spec'} mockServer
 */
const countPorts = (mockServer) => (mockServer === 'spec' ? 3 : 4);

/**
 * The command that starts the spec mock server in mocks/server with the spec folders in packages/<app>/playwright/e2e.
 * @param {{repoRoot: string, app: string, port: number, args?: string[]}} options
 * @returns {[string, string[], Record<string, string>, string]}
 */
const createSpecMockCommand = ({ repoRoot, app, port, args = [] }) => [
  process.execPath,
  [
    resolve(repoRoot, 'mocks/node_modules/tsx/dist/cli.mjs'),
    'server/index.ts',
    '--specs',
    `packages/${app}/playwright/e2e`,
    '--port',
    String(port),
    ...args,
  ],
  {},
  resolve(repoRoot, 'mocks'),
];

/**
 * Mocks, backend and frontend commands for an app served under /<app> by packages/<app>-backend,
 * with its frontend in packages/<app>.
 * @param {{repoRoot: string, ports: number[], mode?: 'dev' | 'built', testMode?: boolean, app: string,
 *   createBackendEnv: (mockURL: string) => Record<string, string>, mockServer?: 'legacy' | 'spec',
 *   mockArgs?: string[], mockHealthPath: string, backendHealthPath: string, endpointsCachedByBackend?: string[]}} options
 *   ports is [mock, backend, frontend, mock admin]. Only the legacy mock server uses the last one; see countPorts.
 *   mockServer 'spec' starts mocks/server with the spec folders in packages/<app>/playwright/e2e, instead of
 *   @mocks-server in mocks/mocks.
 * @returns {{baseURL: string, mockURL: string, adminURL: string, backendURL: string, mockServer: 'legacy' | 'spec',
 *   commands: [string, string[], Record<string, string>, string][], healthURLs: string[],
 *   endpointsCachedByBackend: string[]}}
 */
const createAppServerConfig = ({
  repoRoot,
  ports,
  mode = 'dev',
  testMode = false,
  app,
  createBackendEnv,
  mockServer = 'legacy',
  mockArgs = [],
  mockHealthPath,
  backendHealthPath,
  endpointsCachedByBackend = [],
}) => {
  const [mockPort, backendPort, frontendPort, mockAdminPort] = ports;
  const mockURL = `http://127.0.0.1:${mockPort}`;
  const adminURL = mockServer === 'spec' ? `${mockURL}/__admin` : `http://127.0.0.1:${mockAdminPort}`;
  const backendURL = `http://127.0.0.1:${backendPort}`;
  const baseURL = mode === 'built' ? backendURL : `http://127.0.0.1:${frontendPort}`;
  const vite = resolve(repoRoot, 'node_modules/vite/bin/vite.js');
  const backendEnv = {
    NODE_ENV: 'development',
    ...createBackendEnv(mockURL),
    ...(mode === 'built'
      ? { PORT: String(backendPort), [`${app.toUpperCase()}_BUILD_DIR`]: resolve(repoRoot, `packages/${app}/dist`) }
      : {}),
  };
  return {
    baseURL,
    mockURL,
    adminURL,
    backendURL,
    mockServer,
    endpointsCachedByBackend,
    commands: [
      mockServer === 'spec'
        ? createSpecMockCommand({ repoRoot, app, port: mockPort, args: mockArgs })
        : [
            process.execPath,
            [
              resolve(repoRoot, 'mocks/node_modules/ts-node/dist/bin.js'),
              'mocks/server.ts',
              '--no-plugins.inquirerCli.enabled',
              ...mockArgs,
              `--server.port=${mockPort}`,
              `--plugins.adminApi.port=${mockAdminPort}`,
              ...(testMode ? ['--server.host=127.0.0.1', '--plugins.adminApi.host=127.0.0.1', '--no-files.watch'] : []),
            ],
            testMode ? { TS_NODE_TRANSPILE_ONLY: 'true' } : {},
            resolve(repoRoot, 'mocks'),
          ],
      [
        process.execPath,
        mode === 'built'
          ? [resolve(repoRoot, `packages/${app}-backend/dist/server.mjs`)]
          : [vite, '--clearScreen', 'false', '--strictPort', '--host', '127.0.0.1', '--port', String(backendPort)],
        backendEnv,
        resolve(repoRoot, `packages/${app}-backend`),
      ],
      ...(mode === 'built'
        ? []
        : [
            [
              process.execPath,
              [vite, '--clearScreen', 'false', '--strictPort', '--host', '127.0.0.1', '--port', String(frontendPort)],
              { BACKEND_PORT: String(backendPort), NODE_ENV: 'development' },
              resolve(repoRoot, `packages/${app}`),
            ],
          ]),
    ],
    healthURLs: [
      `${mockURL}${mockHealthPath}`,
      mockServer === 'spec' ? `${adminURL}/health` : `${adminURL}/api/about`,
      `${backendURL}${backendHealthPath}`,
      `${baseURL}/${app}/`,
    ],
  };
};

export { countPorts, createAppServerConfig, createSpecMockCommand };
