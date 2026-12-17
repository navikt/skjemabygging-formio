# FyllUt Playwright tests

End-to-end tests for FyllUt's new renderer, using the real backend and the
mock server. The Cypress specs are legacy and move here in migration slices.

Follow the rules in [docs/testing.md](../../../docs/testing.md), the
repository skill [testing](../../../.github/skills/testing/SKILL.md) and its
[Playwright](../../../.github/skills/testing/references/playwright.md)
and [mock server](../../../.github/skills/testing/references/mock-server.md)
references for writing, migrating and running tests, parallel tests, servers
and reports. Use `fyllut` as `<app>`. The rules below apply only to FyllUt.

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
- Each spec has its own folder with `forms/<formpath>.ts` and `mocks.ts`.
  Override an upstream endpoint with `mockEndpoint` and assert upstream request
  bodies with `expectMockRequest`. See the mock server reference.
- `pnpm start:fyllut:mocks-new` runs FyllUt manually against the same mock
  data. See the `start-dev-servers` skill.

## Helpers

| File                                             | Purpose                                                                 |
| ------------------------------------------------ | ----------------------------------------------------------------------- |
| [fixtures/test.ts](fixtures/test.ts)             | Shared fixtures and `@playwright/test` re-exports, imported as `@test`. |
| [helpers/alert.ts](helpers/alert.ts)             | Assert an Aksel alert by text and variant.                              |
| [helpers/date-picker.ts](helpers/date-picker.ts) | Open the date picker for a labelled date field.                         |
| [helpers/draft.ts](helpers/draft.ts)             | Decode the base64 draft document from an upstream request body.         |
| [helpers/form.ts](helpers/form.ts)               | Shared form actions and network assertions.                             |
