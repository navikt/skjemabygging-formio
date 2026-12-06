/**
 * Starts the scenario mock server for one app on a fixed port, with reload and the mock console.
 * Start the app separately, for example with `pnpm start:fyllut`, with the mock URLs in its .env.
 *
 *   node bin/scenario-mocks.mjs <app> [--port <port>] [--scenario <spec folder>/<scenario>]
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createScenarioMockCommand } from './app-server-config.mjs';
import { startMockConsole } from './mock-console.mjs';
import { isPortFree } from './ports.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const usage = 'Usage: node bin/scenario-mocks.mjs <app> [--port <port>] [--scenario <spec folder>/<scenario>]';

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const parseOptions = () => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: { port: { type: 'string', default: '3300' }, scenario: { type: 'string' } },
    });
  } catch (error) {
    return fail(`${error.message}\n${usage}`);
  }
};

const isHealthy = async (adminURL) => {
  try {
    return (await fetch(`${adminURL}/health`)).ok;
  } catch {
    return false;
  }
};

// No timeout: with errors in the mock data the server waits until a saved fix lets it start.
const waitForHealth = async (adminURL) => {
  while (!(await isHealthy(adminURL))) {
    await new Promise((done) => setTimeout(done, 250));
  }
};

const main = async () => {
  const {
    values,
    positionals: [app],
  } = parseOptions();
  const port = Number(values.port);
  if (!app || !Number.isInteger(port) || port <= 0) fail(usage);
  if (!existsSync(resolve(repoRoot, `packages/${app}/playwright/e2e`))) {
    fail(`${app} has no spec folders in packages/${app}/playwright/e2e.`);
  }
  if (!(await isPortFree(port))) fail(`Port ${port} is in use. Stop the other mock server or choose one with --port.`);

  const args = ['--watch', ...(values.scenario ? ['--scenario', values.scenario] : [])];
  const [command, commandArgs, , cwd] = createScenarioMockCommand({ repoRoot, app, port, args });
  // stdin stays with this process, so the mock console can read it.
  const server = spawn(command, commandArgs, { cwd, stdio: ['ignore', 'inherit', 'inherit'] });
  server.on('exit', (code) => process.exit(code ?? 0));
  ['SIGINT', 'SIGTERM'].forEach((signal) => process.on(signal, () => server.kill(signal)));

  const adminURL = `http://127.0.0.1:${port}/__admin`;
  await waitForHealth(adminURL);
  startMockConsole(adminURL);
};

void main();
