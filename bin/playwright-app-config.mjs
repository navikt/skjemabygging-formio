import { resolve } from 'node:path';

/**
 * @param {string} app
 * @returns {'dev' | 'built'}
 */
const readPlaywrightMode = (app) => {
  const mode = process.env[`${app.toUpperCase()}_PLAYWRIGHT_MODE`] ?? 'dev';
  if (mode !== 'dev' && mode !== 'built') throw new Error(`Unsupported Playwright mode: ${mode}`);
  return mode;
};

/**
 * Playwright settings shared by the app suites: mode, parallelism, retries, output and reporters.
 * Each worker starts its own servers through the app's worker fixture, see playwright-worker-environment.mjs.
 * The app's playwright.config.ts adds `use` and passes the result to defineConfig.
 * @param {{app: string, configDir: string}} options
 */
const createPlaywrightAppConfig = ({ app, configDir }) => {
  const envPrefix = `${app.toUpperCase()}_PLAYWRIGHT`;
  readPlaywrightMode(app);
  // Workers reload the config; inherit the run id so they write to the same output folder.
  const runId = (process.env[`${envPrefix}_RUN_ID`] ??= `${Date.now()}-${process.pid}`);
  const output = resolve(configDir, '.runtime/playwright', runId);
  const ci = !!process.env.CI;

  return {
    testDir: './playwright/e2e',
    fullyParallel: true,
    workers: ci ? 4 : 1,
    retries: ci ? 2 : 0,
    forbidOnly: true,
    timeout: 60000,
    expect: { timeout: 10000 },
    outputDir: resolve(output, 'test-results'),
    reporter: [
      /** @type {const} */ (['list']),
      /** @type {const} */ (['json', { outputFile: resolve(output, 'results.json') }]),
      /** @type {const} */ (['html', { open: 'never', outputFolder: resolve(output, 'html') }]),
    ],
  };
};

export { createPlaywrightAppConfig, readPlaywrightMode };
