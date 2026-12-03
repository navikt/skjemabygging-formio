import { spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname } from 'node:path';

// Per server. The worker fixture timeout covers three servers in dev mode.
const STARTUP_TIMEOUT_MS = 60000;
const STOP_TIMEOUT_MS = 5000;
const LOG_TAIL_LINES = 40;

const allocatePort = async () => {
  const server = createServer();
  await new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', done);
  });
  const address = server.address();
  await new Promise((done, fail) => server.close((error) => (error ? fail(error) : done())));
  if (!address || typeof address === 'string') throw new Error('Could not allocate a test server port');
  return address.port;
};

const readLogTail = (logFile) => {
  try {
    return readFileSync(logFile, 'utf-8').trimEnd().split('\n').slice(-LOG_TAIL_LINES).join('\n');
  } catch {
    return '';
  }
};

// Matches Playwright's webServer readiness check.
const isReady = async (url) => {
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(2000) });
    return response.status < 404;
  } catch {
    return false;
  }
};

/**
 * @param {{name: string, command: string, args: string[], env: Record<string, string>, cwd: string,
 *   readyURLs: string[], logFile: string}} options
 */
const spawnProcess = ({ name, command, args, env, cwd, readyURLs, logFile }) => {
  const log = openSync(logFile, 'a');
  // A process group lets stop() reach children such as Vite's esbuild service.
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    detached: true,
    stdio: ['ignore', log, log],
  });
  closeSync(log);
  let exitCode;
  const exited = new Promise((done) => {
    child.once('exit', (code, signal) => done((exitCode = code ?? signal)));
    child.once('error', (error) => done((exitCode = error.message)));
  });

  const waitUntilReady = async () => {
    const deadline = Date.now() + STARTUP_TIMEOUT_MS;
    for (const url of readyURLs) {
      while (!(await isReady(url))) {
        if (exitCode !== undefined || Date.now() > deadline) {
          signalGroup(child, 'SIGKILL');
          const reason =
            exitCode !== undefined ? `exited with ${exitCode}` : `was not ready within ${STARTUP_TIMEOUT_MS} ms`;
          throw new Error(`${name} ${reason} (${url}). Log ${logFile}:\n${readLogTail(logFile)}`);
        }
        await new Promise((done) => setTimeout(done, 100));
      }
    }
  };

  return {
    waitUntilReady,
    stop: async () => {
      if (exitCode !== undefined) return;
      signalGroup(child, 'SIGINT');
      const stopped = await Promise.race([
        exited.then(() => true),
        new Promise((done) => setTimeout(() => done(false), STOP_TIMEOUT_MS)),
      ]);
      if (!stopped) {
        signalGroup(child, 'SIGKILL');
        await exited;
      }
    },
    kill: () => signalGroup(child, 'SIGKILL'),
  };
};

const signalGroup = (child, signal) => {
  try {
    if (process.platform === 'win32') child.kill(signal);
    else if (child.pid) process.kill(-child.pid, signal);
  } catch {
    /* already gone */
  }
};

/**
 * Starts the mock server and the app backend, plus the Vite frontend in dev mode, for one Playwright worker.
 * Each worker gets its own ports, so mock route variants and backend caches never reach other workers.
 * @param {{repoRoot: string, mode: 'dev' | 'built', logFile: string,
 *   createServerConfig: (options: {repoRoot: string, ports: number[], mode: 'dev' | 'built', testMode: boolean})
 *     => ReturnType<typeof import('./app-server-config.mjs').createAppServerConfig>}} options
 */
const startWorkerEnvironment = async ({ repoRoot, mode, logFile, createServerConfig }) => {
  mkdirSync(dirname(logFile), { recursive: true });
  const ports = await Promise.all(Array.from({ length: 4 }, allocatePort));
  const plan = createServerConfig({ repoRoot, ports, mode, testMode: true });
  const [mocks, backend, frontend] = plan.commands.map(([command, args, env, cwd], index) => ({
    name: ['Mocks', 'Backend', 'Frontend'][index],
    command,
    args,
    env,
    cwd,
    logFile,
    readyURLs: [[plan.healthURLs[0], plan.healthURLs[1]], [plan.healthURLs[2]], [plan.healthURLs[3]]][index],
  }));

  // Tracks servers from spawn on, so a worker that exits during startup also stops them.
  const running = new Set();
  const killAll = () => running.forEach((server) => server.kill());
  // Fixture teardown does not run when the worker process exits abruptly.
  process.once('exit', killAll);
  const start = async (options) => {
    const server = spawnProcess(options);
    running.add(server);
    await server.waitUntilReady();
    return server;
  };

  try {
    await start(mocks);
    let backendProcess = await start(backend);
    if (frontend) await start(frontend);

    return {
      baseURL: plan.baseURL,
      adminURL: plan.adminURL,
      /**
       * Restarts the backend after a test that selected a variant for a route whose response the backend caches.
       * @param {string[]} variantIds route variant ids such as `get-soknad:success`
       */
      clearBackendCaches: async (variantIds) => {
        if (!variantIds.some((id) => plan.routesCachedByBackend.includes(id.split(':')[0]))) return;
        await backendProcess.stop();
        running.delete(backendProcess);
        backendProcess = await start(backend);
      },
      stop: async () => {
        process.off('exit', killAll);
        await Promise.all([...running].map((server) => server.stop()));
      },
    };
  } catch (error) {
    process.off('exit', killAll);
    killAll();
    throw error;
  }
};

export { startWorkerEnvironment };
