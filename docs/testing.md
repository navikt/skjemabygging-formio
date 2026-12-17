# Testing

These rules decide which tests a change gets, at which level, and how many.

## Principles

- There are no coverage targets.
- A change gets a test only when it adds or changes a behavior worth testing.
- One behavior gets one test, at one level. Before you write a test, look for
  a test that already checks the behavior, and extend it instead.
- A Playwright test may check several behaviors when they share the same page
  load.
- A change tests the failure cases it changes, not every possible failure.
- A bug fix gets one regression test that fails without the fix. Write it at
  the lowest level that reproduces the bug.
- A refactor without a behavior change gets no new tests. The existing tests
  pass unchanged.
- A change that removes a behavior removes its tests in the same commit.
  Fewer tests is an accepted result.
- Run the tests that cover your change before you push. CI runs the full
  suites.

## Choose the test type

| What the change affects                                                                  | Test                                                     |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Pure logic without UI, such as validation, formatting, dates and condition evaluation    | Vitest                                                   |
| A backend service                                                                        | Vitest, one test for each outcome                        |
| Config validation, token handling and access checks, also in middleware                  | Vitest                                                   |
| UI, interaction, focus, navigation or a user flow in FyllUt, Sendinn or a new app        | Playwright                                               |
| Other routes and middleware, and upstream requests, in fyllut-backend or sendinn-backend | Playwright through the app                               |
| Bygger or bygger-backend                                                                 | No new tests, except Vitest for a bygger-backend bug fix |

- Vitest never renders React or the DOM.
- A Vitest test never repeats a check that a Playwright test makes.
- When pure logic decides what a user flow shows, the Playwright test of the
  flow owns the cases it reaches. Vitest covers only the cases Playwright
  cannot reach, such as malformed input.
- A mapper gets no tests of its own. The test of the code that uses it covers
  it.
- Test a function through its exports. Do not mock the internals of the
  module under test.
- A backend service test checks the result, the fallback, the error it throws
  and the decisions it makes, such as skipping a call. It does not check the
  URL, the headers or every field sent upstream. A client is tested through
  its service.
- Cypress is legacy. Never add a Cypress test.

## Do not test

- CSS values, class names and screenshots
- constants, types, re-exports, wiring and trivial getters
- behavior of a library, Aksel or the framework
- log lines
- every combination of input, when one case shows the rule

## Playwright

Follow Playwright's [Best Practices](https://playwright.dev/docs/best-practices)
for user-facing locators, web-first assertions and test isolation. In this
repository, also follow these rules:

- Put each spec in its own folder under `packages/<app>/playwright/e2e/<name>/`,
  with `mocks.ts` and `forms/` when it uses mock data.
- Import `test`, `expect` and Playwright types from `@test`, not from
  `@playwright/test`. ESLint enforces this.
- Keep CSS selectors out of spec files. Put them in shared helpers under
  `playwright/helpers/` with a comment explaining why no user-facing locator
  works. Never use XPath.
- Tests run in parallel, also within a file. Fixtures reset the mock server
  before each test, so a test does not clean up after itself.
- Load the page once per test, and open the step under test by URL when
  earlier steps are not what the test checks.
- Prefer `mockEndpoint` and `expectMockRequest` over `page.route` so tests
  cover the backend too. Use `page.route` only for browser-to-backend
  responses that no upstream response can produce.
