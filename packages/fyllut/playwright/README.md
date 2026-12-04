# FyllUt Playwright tests

End-to-end tests for FyllUt's new renderer, using the real backend and the
mock server. Cypress remains active alongside Playwright during migration.

Follow the repository skill
[playwright-best-practices](../../../.github/skills/playwright-best-practices/SKILL.md)
for writing, migrating and running tests, parallel tests, servers and
reports. Use `fyllut` as `<app>`. The rules below apply only to FyllUt.

## Rules for FyllUt

- FyllUt specs test the new renderer only. The test servers render every form
  with it. Write locators for the new renderer, not alternatives that also
  match the legacy renderer.
- A Cypress test that exists only for the legacy renderer is listed as
  dropped in the migration pull request, with the reason.
- Open a form with `visitForm` from [helpers/form.ts](helpers/form.ts). It
  waits for the config, form and translations to load. Add `?sub=paper` or
  `?sub=digital` to open a step directly.
- `getByTestId` matches the `data-cy` attribute.
- Each spec has its own folder with `form.ts` and `mocks.ts`. Select a
  response with `useScenario`, not `useRouteVariant`. See "Mock server" in the
  skill.
- `pnpm start:fyllut:mocks-new` runs FyllUt manually against the same mock
  data. See the `start-dev-servers` skill.

## Helpers

| File                                             | Purpose                                         |
| ------------------------------------------------ | ----------------------------------------------- |
| [fixtures/test.ts](fixtures/test.ts)             | `test` and `expect` with the shared fixtures.   |
| [helpers/form.ts](helpers/form.ts)               | Shared form actions and network assertions.     |
| [helpers/date-picker.ts](helpers/date-picker.ts) | Open the date picker for a labelled date field. |
