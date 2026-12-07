import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { ADMIN_PATH, createApp } from './app';
import { loadCatalogue } from './catalogue';
import { createState, restoreSnapshot } from './state';
import type { StateSnapshot } from './types';
import { runWatcher } from './watch';

const repoRoot = resolve(__dirname, '../..');

const usage = `Usage: tsx mocks/server/index.ts --specs <dir> --port <port> [options]
  --specs <dir>          Folder with spec folders that have a mocks.ts, for example packages/fyllut/playwright/e2e
  --host <host>          Default 127.0.0.1
  --watch                Reload when mock data changes, and keep the last valid data on errors
  --check                Load the mock data, report problems and exit`;

const { values } = parseArgs({
  options: {
    port: { type: 'string' },
    host: { type: 'string', default: '127.0.0.1' },
    specs: { type: 'string' },
    'state-file': { type: 'string' },
    watch: { type: 'boolean', default: false },
    check: { type: 'boolean', default: false },
  },
});

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const specRoot = values.specs ? resolve(repoRoot, values.specs) : fail(usage);

const load = async () => {
  try {
    return await loadCatalogue({ repoRoot, specRoot });
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
};

const check = async () => {
  const catalogue = await load();
  const variantCount = [...catalogue.endpoints.values()].reduce((sum, variants) => sum + variants.size, 0);
  console.log(
    `Mock data is valid: ${catalogue.forms.size} forms, ${catalogue.drafts.size} drafts, ${variantCount} endpoint variants.`,
  );
};

const serve = async (port: number) => {
  const catalogue = await load();
  const state = createState(catalogue);
  if (values['state-file']) {
    const snapshot: StateSnapshot = JSON.parse(readFileSync(values['state-file'], 'utf-8'));
    const warning = restoreSnapshot(state, catalogue, snapshot);
    if (warning) console.warn(warning);
  }

  const server = createApp({ catalogue, state }).listen(port, values.host, () => {
    console.log(`Mock server listening on http://${values.host}:${port}`);
  });
  server.on('error', (error) => fail(`Mock server failed: ${error.message}`));
  const stop = () => {
    server.close(() => process.exit(0));
    server.closeAllConnections();
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
};

const main = async () => {
  if (values.check) {
    await check();
    return;
  }
  const port = Number(values.port);
  if (!Number.isInteger(port) || port <= 0) fail(usage);
  if (values.watch) {
    runWatcher({
      entry: __filename,
      args: process.argv.slice(2).filter((arg) => arg !== '--watch'),
      adminURL: `http://${values.host}:${port}${ADMIN_PATH}`,
      watchDirs: [specRoot, resolve(repoRoot, 'mocks/builders'), __dirname],
    });
    return;
  }
  await serve(port);
};

void main();
