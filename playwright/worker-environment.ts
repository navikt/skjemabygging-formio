import { type ChildProcess, spawn } from 'node:child_process';
import { closeSync, mkdirSync, openSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:net';
import { dirname } from 'node:path';
import type { createAppServerConfig } from '../bin/app-server-config.mjs';
import type { PlaywrightMode } from './app-config';

// Per server. The worker fixture timeout covers three servers in dev mode.
const STARTUP_TIMEOUT_MS = 60000;
const STOP_TIMEOUT_MS = 5000;
const LOG_TAIL_LINES = 40;

// Below the ephemeral port ranges (Linux from 32768, macOS and Windows from 49152), so the OS never
// gives these ports to outgoing connections or to other programs that ask for port 0.
const PORT_RANGE_START = 20000;
const PORT_RANGE_END = 32768;
const PORTS_PER_WORKER = 16;
const PORT_BLOCKS = Math.floor((PORT_RANGE_END - PORT_RANGE_START) / PORTS_PER_WORKER);

const canListen = (port: number, host?: string) =>
  new Promise<boolean>((done) => {
    const server = createServer();
    server.once('error', () => done(false));
    server.listen(port, host, () => server.close(() => done(true)));
  });

// The servers listen on 127.0.0.1 or on all interfaces, so the port must be free on both.
const isPortFree = async (port: number) => (await canListen(port, '127.0.0.1')) && (await canListen(port));

/**
 * Picks free ports from a block that no other worker in the run uses.
 * The workers in a run share the runner as parent. Its pid times 64 puts runs with nearby pids far apart,
 * which makes it unlikely that two concurrent runs pick the same block.
 */
const allocatePorts = async (count: number, parallelIndex: number) => {
  const start = PORT_RANGE_START + ((process.ppid * 64 + parallelIndex) % PORT_BLOCKS) * PORTS_PER_WORKER;
  const ports: number[] = [];
  for (let port = start; port < start + PORTS_PER_WORKER && ports.length < count; port++) {
    if (await isPortFree(port)) ports.push(port);
  }
  if (ports.length < count) {
    throw new Error(`Found ${ports.length} of ${count} free ports in ${start}-${start + PORTS_PER_WORKER - 1}`);
  }
  return ports;
};

const readLogTail = (logFile: string) => {
  try {
    return readFileSync(logFile, 'utf-8').trimEnd().split('\n').slice(-LOG_TAIL_LINES).join('\n');
  } catch {
    return '';
  }
};

// Matches Playwright's webServer readiness check.
const isReady = async (url: string) => {
  try {
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(2000) });
    return response.status < 404;
  } catch {
    return false;
  }
};

type ServerOptions = {
  name: string;
  command: string;
  args: string[];
  env: Record<string, string>;
  cwd: string;
  readyURLs: string[];
  logFile: string;
};

type ServerProcess = ReturnType<typeof spawnProcess>;

type ServerConfigFactory = (options: {
  repoRoot: string;
  ports: number[];
  mode: PlaywrightMode;
  testMode: boolean;
}) => ReturnType<typeof createAppServerConfig>;

const spawnProcess = ({ name, command, args, env, cwd, readyURLs, logFile }: ServerOptions) => {
  const log = openSync(logFile, 'a');
  const logStart = statSync(logFile).size;
  // A process group lets stop() reach children such as Vite's esbuild service.
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    detached: true,
    stdio: ['ignore', log, log],
  });
  closeSync(log);
  let exitCode: number | string | undefined;
  const exited = new Promise<void>((done) => {
    child.once('exit', (code, signal) => {
      exitCode = code ?? signal ?? undefined;
      done();
    });
    child.once('error', (error) => {
      exitCode = error.message;
      done();
    });
  });

  // The mock server keeps running when one of its ports is taken, so look for the error in its log.
  const portTaken = () => readFileSync(logFile).subarray(logStart).includes('EADDRINUSE');

  const waitUntilReady = async () => {
    const deadline = Date.now() + STARTUP_TIMEOUT_MS;
    for (const url of readyURLs) {
      while (!(await isReady(url))) {
        const taken = portTaken();
        if (taken || exitCode !== undefined || Date.now() > deadline) {
          signalGroup(child, 'SIGKILL');
          const reason = taken
            ? 'could not listen because a port is in use'
            : exitCode !== undefined
              ? `exited with ${exitCode}`
              : `was not ready within ${STARTUP_TIMEOUT_MS} ms`;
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
        new Promise<boolean>((done) => setTimeout(() => done(false), STOP_TIMEOUT_MS)),
      ]);
      if (!stopped) {
        signalGroup(child, 'SIGKILL');
        await exited;
      }
    },
    kill: () => signalGroup(child, 'SIGKILL'),
  };
};

const signalGroup = (child: ChildProcess, signal: NodeJS.Signals) => {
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
 */
const startWorkerEnvironment = async ({
  repoRoot,
  mode,
  logFile,
  parallelIndex,
  createServerConfig,
}: {
  repoRoot: string;
  mode: PlaywrightMode;
  logFile: string;
  parallelIndex: number;
  createServerConfig: ServerConfigFactory;
}) => {
  mkdirSync(dirname(logFile), { recursive: true });
  const ports = await allocatePorts(4, parallelIndex);
  const plan = createServerConfig({ repoRoot, ports, mode, testMode: true });
  const [mocks, backend, frontend] = plan.commands.map(([command, args, env, cwd], index): ServerOptions => ({
    name: ['Mocks', 'Backend', 'Frontend'][index],
    command,
    args,
    env,
    cwd,
    logFile,
    readyURLs: [[plan.healthURLs[0], plan.healthURLs[1]], [plan.healthURLs[2]], [plan.healthURLs[3]]][index],
  }));

  // Tracks servers from spawn on, so a worker that exits during startup also stops them.
  const running = new Set<ServerProcess>();
  const killAll = () => running.forEach((server) => server.kill());
  // Fixture teardown does not run when the worker process exits abruptly.
  process.once('exit', killAll);
  const start = async (options: ServerOptions) => {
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
       * @param variantIds route variant ids such as `get-soknad:success`
       */
      clearBackendCaches: async (variantIds: string[]) => {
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
export type { ServerConfigFactory };
