---
name: testing
description: >-
    Mandatory repository guidance for every test change or review. Always use
    when you write, change, review, run or delete a test, or decide whether a
    change needs one. Covers Playwright, Vitest, legacy Cypress and mock data.
---

# Testing

This skill decides which tests a change gets, at which level, and how many.
The references hold the details:

- [references/playwright.md](references/playwright.md) covers writing,
  migrating and running Playwright specs.
- [references/mock-server.md](references/mock-server.md) covers mock data for
  Playwright specs and checks of upstream request bodies.

These rules take precedence over general testing guidance, such as Nav's
`testing.instructions.md` and the `fyllut-playwright-best-practices` skill.
In this repository:

- there are no coverage targets
- new code gets a test only when it adds a behavior worth testing, as
  described in [How many tests](#how-many-tests)
- a change tests the failure cases it changes, not every possible failure
- you run the tests that cover the change before you push, and CI runs the
  full suites
- a Playwright test does not clean up after itself, because the fixtures
  reset the mock data before each test
- deleting a test by the rules in [Deleting existing tests](#deleting-existing-tests)
  needs no approval

## Choose the test type

| What the change affects                                                                     | Test                                                                            |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Pure logic without UI, such as validation, value formatting, dates and condition evaluation | Vitest. These are the most important Vitest tests                               |
| A backend service                                                                           | Vitest for the outcomes that matter. See [Backend services](#backend-services)  |
| Config validation, token handling and access checks, also in middleware                     | Vitest                                                                          |
| UI, interaction, focus, navigation or a user flow in FyllUt, Sendinn or a new app           | Playwright                                                                      |
| Other routes and middleware, and upstream requests, in fyllut-backend or sendinn-backend    | Playwright through the app. Check the upstream request with `expectMockRequest` |
| Bygger or bygger-backend                                                                    | See [Bygger](#bygger)                                                           |

- A mapper converts data from one format to another, such as to or from an
  upstream service. It gets no tests of its own. The test of the code that
  uses it covers it.
- Vitest never renders React or the DOM. Do not add `@testing-library`
  tests, and do not extend the ones that exist.
- A Vitest test is a unit test or a structural test across a whole registry or
  schema. It never repeats a check that a Playwright test makes, such as a
  value in an upstream request body.
- When pure logic decides what a user flow shows, such as which page or
  option appears, the Playwright test of that flow owns the cases it reaches.
  Vitest covers only the cases Playwright cannot reach, such as malformed
  input.
- Test a function through its exports. Do not mock the internals of the module
  under test.

## Backend services

Service tests are the main backend tests. Playwright reaches most services
through the app, so a service test checks only what the callers depend on:

- each outcome, such as the result, the fallback when the upstream returns
  nothing, and the error the service throws
- the decisions the service makes, such as skipping the call when input is
  missing

Write one test for each outcome. Do not check the URL, the headers or every
field the service sends. A client is tested through its service, not on its
own.

The service test owns these outcomes, even when a Playwright test passes
through the service. Playwright owns the user flow and the request values in
`expectMockRequest`. A normal result that both reach is not a duplicate.

## How many tests

Follow these steps before you write a test:

1. **List the behaviors.** Write one line for each behavior the change adds or
   changes, including changed failure and recovery behavior. A test that
   checks nothing on the list is not written.
2. **Find what covers them.** Search the specs and Vitest files for the
   component, endpoint or function. When a test already checks the behavior,
   change or extend that test.
3. **One behavior, one test, one level.** Do not check the same behavior in
   two tests, at the same or another level. A service outcome belongs to the
   service test, see [Backend services](#backend-services).
4. **Prefer extending a test that has the same setup.** A Playwright test may
   check several behaviors when they share the page load.

Rules by kind of change:

- A bug fix gets one regression test that fails without the fix, at the
  lowest level that reproduces the bug.
    - When the component's browser tests are still in Cypress, write the test
      in the component's Playwright spec, and create the spec when it does not
      exist. The migration slice adds the rest later.
    - When only the legacy renderer has the bug, test the logic with Vitest if
      it is pure. Otherwise add no test, and describe the manual check in the
      pull request.
- A refactor without a behavior change gets no new tests. The existing tests
  pass unchanged.
- A change that removes a behavior removes its tests in the same commit.
  Fewer tests is an accepted result.

Do not test:

- visual details: CSS values such as spacing, sizes and colours, class names
  and screenshots
- constants, types, re-exports, wiring and trivial getters
- behavior of a library, Aksel or the framework
- log lines
- every combination of input when one case shows the rule

## Assertions

- Avoid tautological and vacuous assertions:
    - Do not derive expected values from the UI or the code under test, such as
      reading an input value back to build an expected request body. Use fixed
      test constants.
    - Do not assert a state that was already true before the action without
      first asserting a visible post-action state, such as a rendered error
      summary or a navigation.
- Mutation-check key assertions: for each behavior a test covers, verify that
  breaking the implementation, changing a submitted value, or targeting the
  wrong field causes the test to fail.

## Deleting existing tests

Many existing tests break these rules. You may delete one that:

- renders React or the DOM in Vitest
- checks something in the "Do not test" list
- duplicates another test, at the same or another level
- checks behavior that no longer exists
- tests a mapper on its own

Before you delete a test, check that each behavior it covers that is worth
keeping has another test. Put the cleanup in its own commit, and list the
deleted tests with the reason in the pull request description.

These rules do not apply to Cypress, Bygger and bygger-backend tests. A
Cypress test is deleted when its behavior is removed, or by the migration
plan in #2389. A Bygger or bygger-backend test is deleted only when its
behavior is removed.

## Test titles

- A title says what the test checks, in present tense, such as
  `rejects an invalid account number`.
- The title matches the assertions. When a test changes what it checks,
  change the title too.

## Vitest

Run the tests for one package from the repository root:

```sh
pnpm --dir packages/<package> exec vitest run <file or folder>
```

Other packages import shared-domain, shared-frontend, shared-components and
shared-backend from `dist/`. After you change one of them, run `pnpm run build`
in it before you run tests in a package that depends on it.

## Legacy Cypress

The Cypress specs in `packages/fyllut/cypress` and `packages/bygger/cypress`
are legacy.

- Never add a Cypress spec or a Cypress test, and never add assertions to one.
- When a change breaks a Cypress test, fix it with the smallest change that
  keeps what it checks.
- FyllUt specs move to Playwright only in a migration slice, as described in
  "Moving tests from Cypress" in the Playwright reference.
- Do not add forms, route variants or `tcNN` request bodies to `mocks/mocks`
  for Cypress.
- Some specs check a backend request body against a fixture in
  `mocks/mocks/data/test-cases/`. When the body changes on purpose, update
  the fixture. The mock server log names the paths that differ.

To run a spec, start the servers with
`pnpm start:<app>:mocks -- --no-runtime-config` as in the `start-dev-servers`
skill. Then run the spec with the frontend URL from the output, without the
`/fyllut` suffix:

```sh
cd packages/<app> && XDG_CONFIG_HOME="$PWD/.cypress-home" pnpm exec cypress run \
  --config "baseUrl=<frontend URL>" \
  --expose "MOCKS_ADMIN_PORT=<mock admin port>" \
  --browser electron \
  --spec cypress/e2e/<path>.cy.ts
```

Bygger has no mock server, so leave out `--expose`.

CI runs FyllUt against the built app and also runs the tests that call
`cy.skipIfNoIncludeDistTests()`. Development mode skips them. To run them
locally, build and start as CI does in `.github/workflows/cypress-tests.yaml`:

```sh
pnpm build:fyllut
pnpm mocks:fyllut:no-cli   # port 3300, in its own terminal
pnpm preview:fyllut        # port 3001, in its own terminal
pnpm --dir packages/fyllut exec cypress run --browser electron \
  --spec cypress/e2e/<path>.cy.ts --expose INCLUDE_DIST_TESTS=true
```

These ports are fixed. When they are in use, ask the user before you stop
anything.

When a spec you did not touch fails, check its latest run on the base branch
first. A failure that is already there is fixed on the base branch in its own
commit.

## Bygger

Bygger will be replaced by a new form builder app, which uses Playwright for
its tests.

- Bygger gets no new tests and no move to Playwright.
- bygger-backend keeps its Vitest tests. A new test is added only for a bug
  fix.
