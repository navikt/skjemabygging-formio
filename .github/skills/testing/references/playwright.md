# Playwright

Rules for writing, migrating, reviewing and running Playwright specs. Read
[the testing skill](../SKILL.md) first. It decides whether a change needs a
test. An app can have a guide in `packages/<app>/playwright/README.md` with
the rules and helpers that apply only to that app. Read it as well.

## Core rules

- Find elements the way users perceive them. See [Locators](#locators).
- Use assertions that wait for the expected state, such as `toBeVisible`,
  `toHaveText` and `toHaveValue`. Do not use `waitForTimeout`, `networkidle`
  or a one-time check such as `expect(await locator.isVisible()).toBe(true)`.
- Before you assert that something is absent, such as with `toHaveCount(0)`
  or `toBeHidden`, assert a state that shows the action has finished. An
  absence check right after a click passes before the page has reacted.
- To check a request, start `page.waitForRequest` or `page.waitForResponse`
  before the action that sends it, then await it.
- Check the values the test entered, not only that a value exists. A shared
  helper returns what it read, such as a request body, and the test asserts
  the values against fixed constants rather than values read back from the UI.
  `toBeTruthy` or a length above zero catches almost no bugs.
- Do not assert only pre-existing state after an action. For example, before
  asserting that a submit request was not sent, assert that the error summary
  became visible after clicking submit.
- Each test is independent of other tests. See [Parallel tests](#parallel-tests).
- Fixtures set up the state a test needs. Import `test`, `expect`, and
  Playwright types from `@test`, not from `@playwright/test` or a relative
  path. `@test` maps to the app's `playwright/fixtures/test.ts`, and ESLint
  enforces this.

## Locators

Use the first locator in this list that identifies the element:

1. `getByRole` with `name`
2. `getByLabel`
3. `getByPlaceholder`
4. `getByText`
5. `getByAltText`
6. `getByTitle`
7. `getByTestId`, only when none of the above identifies the element

- Add `exact: true` when one name is the start of another.
- Narrow a search with `filter({ has })`, `filter({ hasText })` or by
  chaining from a container found by role, such as a dialog or a group.
- Only shared helpers in `playwright/helpers/` may find elements by CSS. A
  function inside a spec file is not a shared helper. Name the helper after
  what it finds, and add a comment that says why no user-facing locator works.
- Never use XPath, not even in a helper.
- Lint fails when a spec calls `locator()`, an element handle such as `$`,
  `waitForSelector` or a page action with a selector. `eslint.config.mjs`
  lists the specs the rule applies to.

## What browser tests do not check

Browser tests check what a user can see and do. They do not check:

- CSS values such as spacing, sizes and colours
- class names
- behavior that a unit test or another browser test already covers

Visual details are dropped. They do not move to screenshot tests.

## Speed

Every test adds to the CI run, and the slowest steps are page loads and
clicks through earlier pages. Follow these rules:

- Load the page once per test. Do not visit a page in `beforeEach` when the
  test then visits it again.
- Start at the page under test. Open a later step by its URL instead of
  clicking through earlier steps, unless those steps are what the test checks.
- Test HTTP status codes and server routing with the `request` fixture. It
  sends the request without opening a browser page.
- Keep several assertions in one test when they share the same setup. Do not
  repeat one slow setup in many tests that each check one detail.
- Stub calls that the test does not depend on, such as logging, with
  `page.route` in a fixture.
- Wait for a response or a UI state, never for a fixed time.
- Do not raise a timeout to make a test pass. Find out what the test waits
  for.

## Parallel tests

Tests run in parallel, also tests in the same file. Each Playwright worker
starts its own mock server and app backend, and runs one test at a time. The
rules:

1. Every test can run alone, in any order and at the same time as any other
   test in the same app.
2. A test never relies on another test having run first or on state that
   another test left behind. This also applies to tests in the same file.
3. When a test selects a mock response, only that test gets it. Tests that
   run at the same time get the default response or the response they
   selected themselves.
4. When a test ends, passed or failed, the mock responses it selected no
   longer apply.
5. Endpoint overrides, recorded requests and saved drafts never
   need a lock or `test.describe.serial`. They only change the worker's own
   servers.

Rules 3 and 4 hold because each worker has its own mock server and backend,
an automatic test fixture resets the mock responses before each test, and
Playwright starts a new worker with new servers after a failed test.

Playwright's built-in `-exclusive-` lock runs a test while no other test runs.
Use it only for a test that changes something all workers share, such as a
file in the repo, and add a comment with the reason. No test needs it today.

```ts
// Runs alone: <reason>
test('<title>', { lock: '-exclusive-' }, async ({ page }) => {
```

Some backend calls keep their response in memory, such as Sendinn's global
translations. When a test calls `mockEndpoint` for such an endpoint, the
fixture restarts the worker's backend after the test. The endpoint IDs are
listed in `endpointsCachedByBackend` in `bin/<app>-server-config.mjs`. Add the
endpoint ID there when you add a backend cache for a mocked call. The restart
comes after the test, so the backend may already have cached the default
response when the test starts.

CI runs several workers and retries a failed test up to two times. A test
that passes on retry is flaky. The job passes, and the job summary lists the
test. Fix a flaky test. Do not rely on the retry. Local runs use one worker
and do not retry.

## Folders

Specs are in `packages/<app>/playwright/e2e/`.

- There are no group folders. Each spec is named after the component or the
  flow it tests, in kebab-case, such as `date-picker` or
  `resumed-draft-prefill`. A component has one spec.
- Each spec has its own folder: `e2e/date-picker/date-picker.spec.ts`. A spec
  with mock data has `mocks.ts` in the same folder, and `forms/` when it loads
  forms. The rules for
  mock data are in [mock-server.md](mock-server.md).
- To run several related specs together, list their folders or use `--grep`.
- Shared helpers are in `playwright/helpers/` and fixtures in
  `playwright/fixtures/`.

## Test names

- The outer `describe` names the component or the flow, such as
  `BankAccount` or `Static PDF`. Use at most one more `describe` level, to
  group tests that share a setup, such as `Validation`.
- Follow the title rules in the testing skill. Do not copy the title of a
  Cypress test.

## Moving tests from Cypress

Write the Playwright tests from a list of behaviors, not from the Cypress
code.

1. **List the behaviors.** Read the Cypress file, its setup hooks and the
   shared commands it calls. Write one line for each behavior they check.
   Hooks and shared commands often check behavior too.
2. **Mark each behavior** as one of these:
    - user behavior
    - regression for a known bug
    - visual detail
    - duplicate

    Focus checks, language variants, request checks and negative assertions
    count as user behavior.

3. **Write the tests from the list.** Cover user behavior and regressions.
   Drop visual details. Drop a duplicate and name the test that covers it.
4. **Compare** the new tests with the list. Every behavior marked as user
   behavior or regression has a Playwright test or unit test that covers it.
   A matching test count or a green run does not show this.

Add a comment above each Cypress test that names its Playwright counterpart
or says that it was dropped:

```ts
// Playwright: packages/<app>/playwright/e2e/<folder>/<file>.spec.ts | <describe> > <test title>
// Playwright: dropped (visual detail: checks the input width)
```

Older specs for a component, such as tests of a deprecated version, join the
slice for the current version of the component. Fewer tests than in Cypress is
an accepted result.

### Pull request description

The pull request lists every Cypress test it replaces and the behaviors each
test checks. Each behavior names the test that covers it, or says why it was
dropped:

```md
| Cypress test                  | Behavior   | Covered by                               |
| ----------------------------- | ---------- | ---------------------------------------- |
| `<file>.cy.ts` > <test title> | <behavior> | `<folder>/<file>.spec.ts` > <test title> |
|                               | <behavior> | Unit test: `<file>.test.ts`              |
|                               | <behavior> | Dropped: visual detail                   |
```

## Running

Run these commands from the repository root. Do not start servers first.
Install Chromium once per Playwright version:

```sh
pnpm --dir packages/<app> exec playwright install chromium
```

```sh
# Development mode, with Vite
pnpm playwright:<app>

# Built mode, as in CI. The test command does not rebuild.
pnpm build:<app>
pnpm playwright:<app>:built

# One spec. The path is relative to packages/<app>.
pnpm playwright:<app> playwright/e2e/<spec-folder>

# One test
pnpm playwright:<app> --grep "<test title>"

# Check a new or changed spec for flaky tests, in parallel as in CI
pnpm playwright:<app>:built playwright/e2e/<folder> --repeat-each=3 --workers=4
```

`--list`, `--headed`, `--debug` and `--ui` work as in the Playwright CLI.
Add options directly after the script name, without `--`. With `--`,
Playwright ignores them and runs with the defaults, without an error.
Tests that need the compiled server call `skipUnlessBuilt()` from the
fixtures. Development mode skips them. In development mode each worker also
starts two Vite servers. If Vite exits with `EMFILE`, add
`CHOKIDAR_USEPOLLING=true` before the command.

## Servers and reports

Code that both apps share is in the root `playwright/` folder. The shared
fixtures in `playwright/fixtures.ts` start the servers, reset the mock
responses and stub the frontend log endpoint for every `page`. Each app's
`playwright/fixtures/test.ts` adds them to `test`. The `appEnvironment`
worker fixture starts the servers through `playwright/worker-environment.ts`.
It takes the commands from `bin/<app>-server-config.mjs`, the same commands
that
`pnpm start:<app>:mocks` uses. Each worker takes free ports from its own
block between 20000 and 32767. That range is below the ports the OS gives
to outgoing connections, so another worker or a browser connection cannot
take a port before the server listens. A server that does not answer its
health URL within 60 seconds, or that logs `EADDRINUSE`, fails the worker's
tests, and the error shows the end of the server log.

Each run writes to `packages/<app>/.runtime/playwright/<run>/`:

- `html/`, the HTML report with traces and screenshots of failed tests. Open
  it with `pnpm --dir packages/<app> exec playwright show-report <folder>`.
- `results.json`, the JSON report
- `servers/worker-<n>.log`, the server output for each worker

The CI workflow `.github/workflows/playwright-tests.yaml` runs each app in
built mode. When a test fails or is flaky, it uploads these files as an
artifact. The job summary lists failed and flaky tests with a link to the
artifact.

Runner options are in `playwright/app-config.ts`. The job summary comes
from `bin/playwright-ci-summary.mjs`.
