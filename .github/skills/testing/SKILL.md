---
name: testing
description: >-
    Mandatory repository guidance for every test change or review. Always use
    when you write, change, review, run or delete a test, or decide whether a
    change needs one. Covers Playwright, Vitest, legacy Cypress and mock data.
---

# Testing

Read [docs/testing.md](../../../docs/testing.md) first. It holds the
principles, how to choose the test type, what not to test and repository
Playwright rules. This skill adds the rules and steps agents need on top of
it. The references hold the details:

- [references/playwright.md](references/playwright.md) covers writing,
  migrating and running Playwright specs.
- [references/mock-server.md](references/mock-server.md) covers mock data for
  Playwright specs and checks of upstream request bodies.

The rules in `docs/testing.md` and this skill take precedence over general
testing guidance, such as Nav's `testing.instructions.md` and the
`fyllut-playwright-best-practices` skill. They are repository defaults, not
questions for the user. Deleting a test by the rules in
[Deleting existing tests](#deleting-existing-tests) needs no approval.

## Test type details

- Pure logic tests are the most important Vitest tests.
- A Vitest test is a unit test or a structural test across a whole registry
  or schema.
- Do not add `@testing-library` tests, and do not extend the ones that exist.
- Check upstream request bodies in Playwright with `expectMockRequest`, not
  in Vitest.
- A service test owns the service outcomes, even when a Playwright test
  passes through the service. Playwright owns the user flow and the request
  values in `expectMockRequest`. A normal result that both reach is not a
  duplicate.

## How many tests

Follow these steps before you write a test:

1. **List the behaviors.** Write one line for each behavior the change adds or
   changes, including changed failure and recovery behavior. A test that
   checks nothing on the list is not written.
2. **Search first.** Look through the specs and Vitest files for the
   component, endpoint or function, then follow the principles in
   `docs/testing.md` to extend an existing test or share a page load before
   adding a new test.

A bug fix gets its regression test as follows:

- When the component's browser tests are still in Cypress, write the test in
  the component's Playwright spec, and create the spec when it does not
  exist. The migration slice adds the rest later.
- When only the legacy renderer has the bug, test the logic with Vitest if it
  is pure. Otherwise add no test, and describe the manual check in the pull
  request.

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
- checks something in the "Do not test" list in docs/testing.md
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

- Never add assertions to an existing Cypress test.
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
its tests. Bygger tests do not move to Playwright, and bygger-backend keeps
its Vitest tests.
