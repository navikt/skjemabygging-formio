#!/usr/bin/env node
/**
 * Reads the Playwright JSON report for one app in CI.
 *
 * Usage:
 *   node bin/playwright-ci-summary.mjs packages/fyllut            writes `flaky=true|false` to $GITHUB_OUTPUT
 *   node bin/playwright-ci-summary.mjs packages/fyllut --summary  also writes failed and flaky tests to $GITHUB_STEP_SUMMARY
 *
 * Set REPORT_URL to the uploaded report artifact so each listed test links to it.
 */

import { appendFileSync, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const [appDir, ...flags] = process.argv.slice(2);
if (!appDir || flags.some((flag) => flag !== '--summary')) {
  console.error('Usage: node bin/playwright-ci-summary.mjs <app-dir> [--summary]');
  process.exit(1);
}

const findResultsFile = () => {
  const runsDir = resolve(appDir, '.runtime/playwright');
  const files = existsSync(runsDir)
    ? readdirSync(runsDir)
        .map((runId) => resolve(runsDir, runId, 'results.json'))
        .filter((file) => existsSync(file))
    : [];
  if (files.length === 0) throw new Error(`No Playwright results.json under ${runsDir}`);
  return files.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
};

const collectTests = (suite, titles = []) => {
  const path = suite.title ? [...titles, suite.title] : titles;
  return [
    ...(suite.specs ?? []).flatMap((spec) =>
      spec.tests.map((test) => ({
        titles: [...path, spec.title],
        file: spec.file,
        line: spec.line,
        status: test.status,
      })),
    ),
    ...(suite.suites ?? []).flatMap((child) => collectTests(child, path)),
  ];
};

const report = JSON.parse(readFileSync(findResultsFile(), 'utf-8'));
const tests = report.suites.flatMap((suite) => collectTests(suite));
const flaky = tests.filter((test) => test.status === 'flaky');
const failed = tests.filter((test) => test.status === 'unexpected');

if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `flaky=${flaky.length > 0}\n`);

if (flags.includes('--summary')) {
  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_SHA, REPORT_URL } = process.env;
  const testDir = relative(process.cwd(), report.config.rootDir ?? resolve(appDir, 'playwright/e2e'));
  const sourceLink = (test) => {
    const path = `${testDir}/${test.file}`;
    const label = `${path}:${test.line}`;
    return GITHUB_REPOSITORY && GITHUB_SHA
      ? `[${label}](${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/blob/${GITHUB_SHA}/${path}#L${test.line})`
      : label;
  };
  const listItem = (test) =>
    `- ${test.titles.slice(1).join(' › ')} (${sourceLink(test)})${REPORT_URL ? ` [report](${REPORT_URL})` : ''}`;
  const { expected = 0, unexpected = 0, skipped = 0 } = report.stats;
  const section = (heading, list) => (list.length > 0 ? [`### ${heading}`, '', ...list.map(listItem), ''] : []);
  const lines = [
    `## Playwright: ${appDir}`,
    '',
    `${expected} passed, ${unexpected} failed, ${flaky.length} flaky, ${skipped} skipped.`,
    '',
    ...section('Failed after all retries', failed),
    ...section('Flaky: failed, then passed on retry', flaky),
  ];
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
  else console.log(lines.join('\n'));
}
