import { type ChildProcess, spawn } from 'node:child_process';
import { type FSWatcher, mkdtempSync, rmSync, watch, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const DEBOUNCE_MS = 300;
const IGNORED = /(^|[/\\])(node_modules|\.runtime|test-results|dist)([/\\]|$)/;

type WatchOptions = { entry: string; args: string[]; adminURL: string; watchDirs: string[] };

// execArgv carries tsx's loader to the child.
const runNode = (entry: string, args: string[]) =>
  spawn(process.execPath, [...process.execArgv, entry, ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

const exitCodeOf = (child: ChildProcess) =>
  new Promise<number>((done) => {
    // A child killed by a signal has no exit code, and its exit event has already fired.
    if (child.exitCode !== null || child.signalCode !== null) done(child.exitCode ?? 1);
    else child.once('exit', (code) => done(code ?? 1));
  });

const readSnapshot = async (adminURL: string) => {
  try {
    const response = await fetch(`${adminURL}/state`, { signal: AbortSignal.timeout(2000) });
    return response.ok ? await response.text() : undefined;
  } catch {
    return undefined;
  }
};

/**
 * Runs the server in a child process and restarts it when mock data changes. A check process loads the new data
 * first. When it fails, the old server keeps running with the last valid data. The restarted server gets the
 * active scenario, the overrides and the saved drafts from the old one.
 */
const runWatcher = ({ entry, args, adminURL, watchDirs }: WatchOptions) => {
  const stateDir = mkdtempSync(join(tmpdir(), 'scenario-mocks-'));
  const stateFile = join(stateDir, 'state.json');
  let server = runNode(entry, args);
  let stopping = false;
  let reloading = false;
  let pending = false;

  const onServerExit = (child: ChildProcess) =>
    child.once('exit', (code) => {
      if (!stopping && child === server) {
        console.error(`Mock server exited with ${code}. Fix the problem and save a file to start it again.`);
      }
    });
  onServerExit(server);

  const reload = async () => {
    if (reloading) {
      pending = true;
      return;
    }
    reloading = true;
    const checkCode = await exitCodeOf(runNode(entry, [...args, '--check']));
    if (checkCode !== 0) {
      console.error('Kept the last valid mock data.');
    } else {
      const snapshot = await readSnapshot(adminURL);
      if (snapshot) writeFileSync(stateFile, snapshot);
      const old = server;
      stopping = true;
      old.kill('SIGTERM');
      await exitCodeOf(old);
      stopping = false;
      server = runNode(entry, [...args, ...(snapshot ? ['--state-file', stateFile] : [])]);
      onServerExit(server);
      console.log('Reloaded the mock data.');
    }
    reloading = false;
    if (pending) {
      pending = false;
      await reload();
    }
  };

  let timer: NodeJS.Timeout | undefined;
  const watchers: FSWatcher[] = watchDirs.map((dir) =>
    watch(dir, { recursive: true }, (_event, file) => {
      if (file && IGNORED.test(file)) return;
      clearTimeout(timer);
      timer = setTimeout(() => void reload(), DEBOUNCE_MS);
    }),
  );

  const shutdown = () => {
    stopping = true;
    watchers.forEach((watcher) => watcher.close());
    server.kill('SIGTERM');
    rmSync(stateDir, { recursive: true, force: true });
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

export { runWatcher };
