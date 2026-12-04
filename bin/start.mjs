#!/usr/bin/env node
/**
 * Starts fyllut, bygger or sendinn on automatically allocated free ports.
 * Designed for sub-agents and CI environments where default ports may be occupied.
 *
 * Usage:
 *   node bin/start.mjs fyllut
 *   node bin/start.mjs bygger
 *   node bin/start.mjs sendinn
 *   node bin/start.mjs fyllut --no-runtime-config
 *   node bin/start.mjs bygger --no-runtime-config
 *   node bin/start.mjs fyllut-new [--scenario <spec folder>/<scenario>]
 *
 *   pnpm start:fyllut:mocks
 *   pnpm start:fyllut:mocks-new
 *   pnpm start:bygger:mocks
 *   pnpm start:sendinn:mocks
 *
 * Output (printed after servers are ready, easy to parse):
 *   START_PID=12345
 *   FYLLUT_MOCK_URL=http://127.0.0.1:3000
 *   FYLLUT_MOCK_ADMIN_PORT=3310
 *   FYLLUT_BACKEND_URL=http://127.0.0.1:3001
 *   FYLLUT_FRONTEND_URL=http://127.0.0.1:3002
 *
 * fyllut-new uses the scenario mock server in mocks/server with the mock data from the Fyllut Playwright
 * spec folders. It reloads when the mock data changes and reads mock commands from the terminal.
 */

import { spawn } from 'child_process';
import { mkdirSync, rmSync, writeFileSync } from 'fs';
import { connect } from 'net';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { createFyllutServerConfig } from './fyllut-server-config.mjs';
import { startMockConsole } from './mock-console.mjs';
import { isPortFree } from './ports.mjs';
import { createSendinnServerConfig } from './sendinn-server-config.mjs';

const loopbackHosts = ['127.0.0.1', '::1'];

const canConnect = (port, host) =>
  new Promise((resolve) => {
    const socket = connect(port, host);
    const done = (connected) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(connected);
    };
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
  });

const waitForPort = (port, timeout = 60000) =>
  new Promise((resolve, reject) => {
    const start = Date.now();
    const attempt = async () => {
      const checks = await Promise.all(loopbackHosts.map((host) => canConnect(port, host)));
      if (checks.some(Boolean)) {
        resolve();
        return;
      }
      if (Date.now() - start > timeout) {
        reject(new Error(`Port ${port} not ready after ${timeout}ms`));
        return;
      }
      setTimeout(() => void attempt(), 250);
    };
    void attempt();
  });

const getFreePorts = async (count, start = 3440) => {
  const ports = [];
  let port = start;
  while (ports.length < count) {
    if (await isPortFree(port)) ports.push(port);
    port++;
  }
  return ports;
};

const isWindows = process.platform === 'win32';
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const nodeExecutable = process.execPath;
const rootViteCliPath = resolve(repoRoot, 'node_modules/vite/bin/vite.js');
const byggerCypressRuntimePath = resolve(repoRoot, 'packages/bygger/.runtime/cypress.mocks.json');
const fyllutCypressRuntimePath = resolve(repoRoot, 'packages/fyllut/.runtime/cypress.mocks.json');
const [target, ...args] = process.argv.slice(2);
const normalizedArgs = args.filter((arg) => arg !== '--');
const shouldWriteRuntimeConfig = !normalizedArgs.includes('--no-runtime-config');
const scenarioIndex = normalizedArgs.indexOf('--scenario');
const scenario = scenarioIndex === -1 ? undefined : normalizedArgs[scenarioIndex + 1];
const unknownArgs = normalizedArgs.filter(
  (arg, index) =>
    arg !== '--no-runtime-config' && (scenarioIndex === -1 || ![scenarioIndex, scenarioIndex + 1].includes(index)),
);
const hasInvalidScenarioArg = scenarioIndex !== -1 && (target !== 'fyllut-new' || !scenario);

const configs = {
  fyllut: async () => {
    const [mockPort, mockAdminPort, backendPort, frontendPort] = await getFreePorts(4);
    const mockUrl = `http://127.0.0.1:${mockPort}`;
    const backendUrl = `http://127.0.0.1:${backendPort}`;
    const frontendUrl = `http://127.0.0.1:${frontendPort}/fyllut`;
    return {
      ...createFyllutServerConfig({ repoRoot, ports: [mockPort, backendPort, frontendPort, mockAdminPort] }),
      ports: [mockPort, mockAdminPort, backendPort, frontendPort],
      summaryLines: [
        `FYLLUT_MOCK_URL=${mockUrl}`,
        `FYLLUT_MOCK_ADMIN_PORT=${mockAdminPort}`,
        `FYLLUT_BACKEND_URL=${backendUrl}`,
        `FYLLUT_FRONTEND_URL=${frontendUrl}`,
      ],
      onReady: shouldWriteRuntimeConfig
        ? () => {
            mkdirSync(resolve(repoRoot, 'packages/fyllut/.runtime'), { recursive: true });
            writeFileSync(
              fyllutCypressRuntimePath,
              JSON.stringify(
                {
                  baseUrl: `http://127.0.0.1:${frontendPort}`,
                  env: {
                    SKJEMABYGGING_PROXY_URL: `${mockUrl}/skjemabygging-proxy`,
                    AZURE_OPENID_CONFIG_TOKEN_ENDPOINT: `${mockUrl}/azure-openid/oauth2/v2.0/token`,
                    FORMIO_PROJECT_URL: `${mockUrl}/formio-api`,
                    MOCKS_ADMIN_PORT: String(mockAdminPort),
                    SEND_INN_HOST: `${mockUrl}/send-inn`,
                    SEND_INN_FRONTEND: `${mockUrl}/send-inn-frontend`,
                    TOKEN_X_WELL_KNOWN_URL: `${mockUrl}/tokenx/.well-known`,
                    BASE_URL: `http://127.0.0.1:${frontendPort}`,
                    FAMILIE_PDF_GENERATOR_URL: mockUrl,
                  },
                },
                null,
                2,
              ),
            );
          }
        : undefined,
      onCleanup: shouldWriteRuntimeConfig ? () => rmSync(fyllutCypressRuntimePath, { force: true }) : undefined,
    };
  },
  'fyllut-new': async () => {
    const [mockPort, backendPort, frontendPort] = await getFreePorts(3);
    const serverConfig = createFyllutServerConfig({
      repoRoot,
      ports: [mockPort, backendPort, frontendPort],
      mockServer: 'scenario',
      mockArgs: ['--watch', ...(scenario ? ['--scenario', scenario] : [])],
    });
    return {
      commands: serverConfig.commands,
      ports: [mockPort, backendPort, frontendPort],
      stdin: 'ignore',
      summaryLines: [
        `FYLLUT_MOCK_URL=${serverConfig.mockURL}`,
        `FYLLUT_MOCK_ADMIN_URL=${serverConfig.adminURL}`,
        `FYLLUT_BACKEND_URL=${serverConfig.backendURL}`,
        `FYLLUT_FRONTEND_URL=http://127.0.0.1:${frontendPort}/fyllut`,
      ],
      onReady: () => startMockConsole(serverConfig.adminURL),
    };
  },
  bygger: async () => {
    const [backendPort, frontendPort] = await getFreePorts(2);
    const backendUrl = `http://127.0.0.1:${backendPort}`;
    const frontendUrl = `http://127.0.0.1:${frontendPort}`;
    return {
      commands: [
        [
          nodeExecutable,
          [rootViteCliPath, '--clearScreen', 'false', '--host', '127.0.0.1', '--port', String(backendPort)],
          { NODE_ENV: 'development' },
          resolve(repoRoot, 'packages/bygger-backend'),
        ],
        [
          nodeExecutable,
          [rootViteCliPath, '--clearScreen', 'false', '--host', '127.0.0.1', '--port', String(frontendPort)],
          { BACKEND_PORT: String(backendPort), NODE_ENV: 'development' },
          resolve(repoRoot, 'packages/bygger'),
        ],
      ],
      ports: [backendPort, frontendPort],
      summaryLines: [`BYGGER_BACKEND_URL=${backendUrl}`, `BYGGER_FRONTEND_URL=${frontendUrl}`],
      onReady: shouldWriteRuntimeConfig
        ? () => {
            mkdirSync(resolve(repoRoot, 'packages/bygger/.runtime'), { recursive: true });
            writeFileSync(
              byggerCypressRuntimePath,
              JSON.stringify(
                {
                  baseUrl: frontendUrl,
                },
                null,
                2,
              ),
            );
          }
        : undefined,
      onCleanup: shouldWriteRuntimeConfig ? () => rmSync(byggerCypressRuntimePath, { force: true }) : undefined,
    };
  },
  sendinn: async () => {
    const [mockPort, mockAdminPort, backendPort, frontendPort] = await getFreePorts(4);
    const mockUrl = `http://127.0.0.1:${mockPort}`;
    const backendUrl = `http://127.0.0.1:${backendPort}/sendinn`;
    const frontendUrl = `http://127.0.0.1:${frontendPort}/sendinn`;
    return {
      ...createSendinnServerConfig({ repoRoot, ports: [mockPort, backendPort, frontendPort, mockAdminPort] }),
      ports: [mockPort, mockAdminPort, backendPort, frontendPort],
      summaryLines: [
        `SENDINN_MOCK_URL=${mockUrl}`,
        `SENDINN_MOCK_ADMIN_PORT=${mockAdminPort}`,
        `SENDINN_BACKEND_URL=${backendUrl}`,
        `SENDINN_FRONTEND_URL=${frontendUrl}`,
      ],
    };
  },
};

if (!configs[target] || unknownArgs.length > 0 || hasInvalidScenarioArg) {
  console.error(
    'Usage: node bin/start.mjs <fyllut|bygger|sendinn> [--no-runtime-config]\n' +
      '       node bin/start.mjs fyllut-new [--scenario <spec folder>/<scenario>]',
  );
  process.exit(1);
}

const { commands, ports, stdin = 'inherit', summaryLines, onReady, onCleanup } = await configs[target]();

// fyllut-new keeps the terminal for mock commands, so the children must not read from it.
const opts = { stdio: [stdin, 'inherit', 'inherit'], shell: false };
const procs = commands.map(([cmd, args, env = {}, cwd = repoRoot]) =>
  spawn(cmd, args, { ...opts, cwd, env: { ...process.env, ...env } }),
);

const killProcess = (pid, signal) =>
  new Promise((resolve) => {
    if (!pid) {
      resolve();
      return;
    }

    if (isWindows) {
      const killer = spawn('taskkill', ['/pid', String(pid), '/t', '/f'], { stdio: 'ignore', shell: false });
      killer.once('exit', () => resolve());
      killer.once('error', () => resolve());
      return;
    }

    try {
      process.kill(pid, signal);
    } catch {
      /* already gone */
    }
    resolve();
  });

let shuttingDown = false;
const shutdown = async (signal, code = 0) => {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  await Promise.all(procs.map((p) => killProcess(p.pid, signal)));
  onCleanup?.();
  process.exit(code);
};

process.on('SIGINT', () => void shutdown('SIGINT', 130));
process.on('SIGTERM', () => void shutdown('SIGTERM', 143));

// Wait for all ports to accept connections, then signal readiness
Promise.all(ports.map((p) => waitForPort(p))).then(() => {
  onReady?.();
  console.log('');
  console.log(summaryLines.join('\n'));
  console.log(`START_PID=${process.pid}`);
});

let exitCode = 0;
let exited = 0;
procs.forEach((p) => {
  p.on('exit', (code) => {
    exitCode = exitCode || code || 0;
    if (++exited === procs.length) {
      onCleanup?.();
      process.exit(exitCode);
    }
  });
});
