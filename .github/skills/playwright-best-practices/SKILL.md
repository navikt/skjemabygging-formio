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
- Before you assert that something is absent, such as with `toHaveCount(0)`
  or `toBeHidden`, assert a state that shows the action has finished. An
  absence check right after a click passes before the page has reacted.
- To check a request, start `page.waitForRequest` or `page.waitForResponse`
  before the action that sends it, then await it.
- Check the values the test entered, not only that a value exists. A shared
  helper returns what it read, such as a request body, and the test asserts
  the values. `toBeTruthy` or a length above zero catches almost no bugs.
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

FyllUt uses the scenario mock server in `mocks/server/`. Sendinn and Cypress
still use `@mocks-server` with the routes in `mocks/mocks/routes/`.

### FyllUt: spec folders and scenarios

Each spec has its own folder with the mock data it needs:

```text
packages/fyllut/playwright/e2e/data-fetcher/
  data-fetcher.spec.ts
  form.ts       form definition, built with the builders in mocks/mocks/form-builder
  mocks.ts      forms, drafts and scenarios for this spec, built with mocks/builders
```

`mocks.ts` exports `defineSpecMocks({ forms, drafts, scenarios })`:

```ts
export default defineSpecMocks({
    forms: [{ form: dataFetcherForm(), translations: dataFetcherTranslations() }],
    scenarios: {
        'no-activities': {
            'registerData.activities': { json: [] },
        },
    },
});
```

- Every form path starts with the folder name without separators. The form in
  `data-fetcher/` is `datafetcher`. The server refuses
  to start when a path breaks this rule, or when two spec folders define the
  same form path or draft ID.
- A folder name that starts with `static` is not allowed, because Vite serves
  `/fyllut/static*` as files.
- A form path can't be a Fyllut route, such as `api`, `config` or `404`. The
  list is `RESERVED_FORM_PATHS` in `mocks/server/catalogue.ts`.
- Import form builders from `@mocks/form-builder`, and `defineSpecMocks` and
  the draft, prefill and request body builders from `@mocks/builders`. Spec
  files are ES modules and the form builders are CommonJS, so only named
  imports work.
- The aliases are `paths` in `mocks/tsconfig.json`, which tsx uses when the
  mock server loads `mocks.ts`, and in the app's Playwright tsconfig, which
  type-checks them. Spec files do not import `mocks.ts` or `form.ts`, so only
  the mock server resolves the aliases at runtime.
- A scenario maps endpoint IDs to responses. The IDs are the keys in
  `mocks/server/endpoints/`. When a test gets a 501, the backend calls an
  endpoint the server does not know. `mocks/server/README.md` describes how to
  add it. A response has `status`, `json`, `text`,
  `headers`, `delayMs` or `expectBody`. A response with only `expectBody` or
  `delayMs` checks or delays the request and then gives the default response.
- Call `useScenario('<name>')` before the action that triggers the call.
  The fixture finds the scenario in the `mocks.ts` next to the spec.
- The server answers in this order: an override set from the terminal, the
  active scenario, then the default response for the endpoint. A request that
  no endpoint handles gets 501, and the server log names the path.
- Write saved drafts, prefill data and expected request bodies with the
  builders in `mocks/builders/index.ts`, not as JSON files. The builders are
  typed with the shared-domain types, so the type check fails when a shared
  type changes and the mock data does not follow.
    - `draft(form, { innsendingsId, submission })` takes the form number, title,
      path and theme from the form. A draft's `skjemanr` must be the form number
      of a form in the same folder, so a spec never depends on another spec's
      form.
    - `prefillData({ ... })` returns prefill data for a synthetic person. Pass
      the values the test checks, so the reader finds them in `mocks.ts`. Return
      it from a scenario: `'innsending.prefillData': { json: prefillData({ ... }) }`.
    - `coverPageBody(form, { ... })` takes the form number and theme from the
      form. Write the values the app computes, such as titles and attachment
      lists, in `mocks.ts`. A builder that computes them with the production
      logic would make the test pass whatever the app sends.
- A draft that the app creates or saves during a test belongs to that worker's
  server and is removed before the next test.
- The server serves only the forms from spec folders. The shared forms in
  `mocks/mocks/routes/formio-api.ts` are for Cypress and Sendinn, which use
  `@mocks-server`.
- Run `pnpm --dir mocks exec tsx server/index.ts --specs packages/fyllut/playwright/e2e --check` to check the mock
  data without starting servers.

An automatic fixture resets the scenario, the overrides and the saved drafts
before each test. A test does not clean up after itself.

Use `page.route` only to change a response between the browser and FyllUt's
own backend that no upstream response can produce. Prefer an upstream
response, so the test covers the backend too.

### Sendinn: route variants

Sendinn starts `@mocks-server` with its own collection in
`mocks/mocks/collections.json`. The collection sets the default response for
each route.

- To get a different response, call the `useRouteVariant` fixture with a
  variant ID, `<route-id>:<variant-id>`, before the action that triggers the
  call. Example: `await useRouteVariant('get-register-data-activities:success-empty')`.
- An automatic fixture resets all variants before each test.
- Add a variant in `mocks/mocks/routes/` when no existing variant gives the
  response the test needs.
- A route can also pick its response from the request data, such as the form
  path, an ID or a token. The test then needs no variant.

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
5. Scenarios, route variants and saved drafts never need a lock or
   `test.describe.serial`. They only change the worker's own servers.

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
translations. When a test selects a variant for such a route, the fixture
restarts the worker's backend after the test. The route IDs are listed in
`routesCachedByBackend` in `bin/<app>-server-config.mjs`. Add the route ID
there when you add a backend cache for a mocked call. `useScenario` does not
restart the backend, because the FyllUt backend caches no mocked call. Moving
Sendinn to scenarios needs that restart, see #2389.

CI runs several workers and retries a failed test up to two times. A test
that passes on retry is flaky. The job passes, and the job summary lists the
test. Fix a flaky test. Do not rely on the retry. Local runs use one worker
and do not retry.

## Folders

Specs are in `packages/<app>/playwright/e2e/`.

- There are no group folders. Each spec is named after the component or the
  flow it tests, in kebab-case, such as `date-picker` or
  `resumed-draft-prefill`. A component has one spec.
- FyllUt puts each spec in its own folder with its mock data:
  `e2e/date-picker/date-picker.spec.ts`. Sendinn has no mock data yet and
  uses `e2e/<topic>.spec.ts`.
- To run several related specs together, list their folders or use `--grep`.
- Shared helpers are in `playwright/helpers/` and fixtures in
  `playwright/fixtures/`.

## Test names

- The outer `describe` names the component or the flow, such as
  `BankAccount` or `Static PDF`. Use at most one more `describe` level, to
  group tests that share a setup, such as `Validation`.
- A test title says what the test checks, in present tense, such as
  `rejects an invalid account number`. Do not start it with "should".
- The title matches the assertions. When a test changes what it checks,
  change the title too.
- Write new titles by these rules. Do not copy the title of a Cypress test.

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
