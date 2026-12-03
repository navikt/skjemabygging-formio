---
name: playwright-best-practices
description: >-
    Write, migrate, review and run Playwright browser tests in
    skjemabygging-formio. Use this for every Playwright spec in any app,
    including when a Cypress test moves to Playwright.
---

# Playwright best practices

Use this skill to write, migrate, review or run a Playwright spec in this
repository. An app can have a guide in `packages/<app>/playwright/README.md`
with the rules and helpers that apply only to that app. Read it as well.

Load `fyllut-playwright-best-practices` for general Playwright practice. When
that skill and this one differ, this skill applies.

## Core rules

- Find elements the way users perceive them. See [Locators](#locators).
- Use assertions that wait for the expected state, such as `toBeVisible`,
  `toHaveText` and `toHaveValue`. Do not use `waitForTimeout`, `networkidle`
  or a one-time check such as `expect(await locator.isVisible()).toBe(true)`.
- To check a request, start `page.waitForRequest` or `page.waitForResponse`
  before the action that sends it, then await it.
- Each test is independent of other tests. See [Parallel tests](#parallel-tests).
- Fixtures set up the state a test needs. Import `test` and `expect` from the
  app's `playwright/fixtures/test.ts`, not from `@playwright/test`.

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
- Only shared helpers in `playwright/helpers/` may find elements by CSS or
  XPath. A function inside a spec file is not a shared helper. Name the helper
  after what it finds, and add a comment that says why no user-facing locator
  works.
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

## Mock server

All apps use the mock server in `mocks/`. Each app starts it with its own
collection in `mocks/mocks/collections.json`. The collection sets the default
response for each route. Routes and their variants are in
`mocks/mocks/routes/`.

- Each spec keeps the mock data it owns in its own folder. See
  [Mock data folders](#mock-data-folders).
- A spec selects a variant only for a call that carries no value its folder
  can own, such as kodeverk, tokens, prefill data or register data
  activities. Never select a variant for a form, a saved draft or an expected
  request body.
- To select a variant, call the `useRouteVariant` fixture with a variant ID,
  `<route-id>:<variant-id>`, before the action that triggers the call.
  Example: `await useRouteVariant('get-register-data-activities:success-empty')`.
- An automatic fixture resets all variants before each test. A test does not
  clean up its own variants.
- Add a variant in `mocks/mocks/routes/` when no existing variant gives the
  response the test needs.
- Use `page.route` only to change a response between the browser and the
  app's own backend that no variant can produce, such as an error status.

## Mock data folders

Each spec has one folder in `mocks/mocks/playwright/<app>/` with the mock data
it owns. The folder path mirrors the spec path. The data for
`packages/fyllut/playwright/e2e/components/bank-account.spec.ts` is in
`mocks/mocks/playwright/fyllut/components/bank-account/`.

The folder's `index.ts` exports the data. Each entry has a key that only this
folder owns, and the mock server picks the entry from that key in the
request:

| Data                         | Key in the request                                     |
| ---------------------------- | ------------------------------------------------------ |
| Forms and their translations | Form path                                              |
| Saved drafts                 | `innsendingsId`                                        |
| Expected cover page bodies   | `navSkjemaId`, the form number of a form in the folder |

Rules for the data:

- A form path starts with the folder path below the app, without separators,
  such as `componentsbankaccount`. Form paths allow only `a-z` and `0-9`. Use
  the form path as the form number.
- A form path must not start with `static`. In dev mode, Vite serves
  `/fyllut/static*` as files, so the form does not load. Choose a flow folder
  name that does not start with `static`.
- Give each saved draft a new `innsendingsId`. The draft's `skjemanr` is the
  form number of a form in the folder.
- A folder never uses data from another folder or from `mocks/mocks/data`.
  When two specs need the same form, each folder has its own copy with its own
  key. When a test moves from Cypress, copy its data to the folder with new
  keys. The Cypress tests keep the shared data.
- An expected body applies to every request with its key. When only one test
  in a spec sends that body, give the test its own form. See
  `pdf-download/static-pdf/`.
- When a spec moves or is deleted, move or delete its folder and rename the
  keys.
- Follow `mock-forms-and-test-cases` for how to build a mock form.

The routes in `mocks/mocks/routes/playwright-spec-data.ts` come first in the
collection. They answer for keys that a folder owns and pass other requests on
to the shared routes. A test therefore needs no variant for its folder data,
and a variant on a shared route does not change it. A request body that does
not match the expected body gets status 400 with the fields that differ.

The mock server does not start when two folders claim the same key, or when a
folder claims a key from `mocks/mocks/data`. The error names both owners. To
key another response on request data, add the key in
`mocks/mocks/playwright/registry.ts` and a route in `playwright-spec-data.ts`.

Sendinn specs have no folders yet. The calls they make carry no value that a
folder can own.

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
5. A test runs alone only when it has the `-exclusive-` lock and a comment
   that states the reason. Other tests wait while it runs.

```ts
// Runs alone: <reason>
test('<title>', { lock: '-exclusive-' }, async ({ readyPage: page }) => {
```

Rules 3 and 4 hold because an automatic test fixture resets the variants
before each test, and Playwright starts a new worker with new servers after a
failed test.

Some backend calls keep their response in memory, such as Sendinn's global
translations. When a test selects a variant for such a route, the fixture
restarts the worker's backend after the test. The route IDs are listed in
`routesCachedByBackend` in `bin/<app>-server-config.mjs`. Add the route ID
there when you add a backend cache for a mocked call.

CI runs several workers and retries a failed test up to two times. A test
that passes on retry is flaky. The job passes, and the job summary lists the
test. Fix a flaky test. Do not rely on the retry. Local runs use one worker
and do not retry.

## Folders

Specs are in `packages/<app>/playwright/e2e/`.

- A component spec goes in `components/`. Each component has one spec, named
  after the component in kebab-case, such as `components/date-picker.spec.ts`.
- Other specs go in a folder named after the user flow they test:
  `e2e/<flow>/<topic>.spec.ts`.
- When no folder fits, add a folder named after the flow. Each migration slice
  names the flow folders it adds in its pull request.
- Shared helpers are in `playwright/helpers/` and fixtures in
  `playwright/fixtures/`.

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
pnpm playwright:<app> playwright/e2e/components/<component>.spec.ts

# One test
pnpm playwright:<app> --grep "<test title>"

# Check a new or changed spec for flaky tests, in parallel as in CI
pnpm playwright:<app>:built playwright/e2e/<folder> --repeat-each=3 --workers=4
```

`--list`, `--headed`, `--debug` and `--ui` work as in the Playwright CLI.
Tests that need the compiled server call `skipUnlessBuilt()` from the
fixtures. Development mode skips them. In development mode each worker also
starts two Vite servers. If Vite exits with `EMFILE`, add
`CHOKIDAR_USEPOLLING=true` before the command.

## Servers and reports

The `appEnvironment` worker fixture in `playwright/fixtures/test.ts` starts
the servers through `bin/playwright-worker-environment.mjs`. It takes the
commands from `bin/<app>-server-config.mjs`, the same commands that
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

Runner options are in `bin/playwright-app-config.mjs`. The job summary comes
from `bin/playwright-ci-summary.mjs`.
