# Mock server

Rules for the mock data that Playwright specs use. Read
[the testing skill](../SKILL.md) first. `mocks/server/README.md` describes
the server itself: endpoints, the admin API and when to change the server.

FyllUt uses the scenario mock server in `mocks/server/`. Sendinn and Cypress
still use `@mocks-server` with the routes in `mocks/mocks/routes/`.

## FyllUt: spec folders and scenarios

Each spec has its own folder with the mock data it needs:

```text
packages/fyllut/playwright/e2e/data-fetcher/
  data-fetcher.spec.ts
  form.ts       form definition, built with the builders in mocks/builders/form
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
- Import form builders from `@mocks/builders/form`, and `defineSpecMocks` and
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

## FyllUt: upstream request bodies

To check the body that the backend sends to an upstream service, give the
endpoint an `expectBody` in a scenario. The server compares the request with
`body`, leaves out the dot paths in `exclude`, and answers 400 with the
differences when they do not match. The backend gets the 400, so the app
does not reach the state the test expects next. The server log names the
paths that differ.

```ts
scenarios: {
    ettersending: {
        'proxy.foersteside': {
            expectBody: {
                body: coverPageBody(form, { foerstesidetype: 'ETTERSENDELSE', spraakkode: 'NB' /* ... */ }),
            },
        },
    },
},
```

- Write the expected body with a builder from `@mocks/builders` when one
  exists, and write out the values the test checks.
- Leave out only values that change between runs, such as generated IDs.
  Never leave out the field the test is about.

## Sendinn: route variants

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
- Sendinn moves to the scenario server in #2389. Until then, a new Sendinn
  spec may add a variant. The testing skill has the rules for Cypress.
