# Mock server

Rules for the mock data that Playwright specs use. Read
[the testing skill](../SKILL.md) first. `mocks/server/README.md` describes
the server itself: endpoints, the admin API and when to change the server.

FyllUt uses the spec mock server in `mocks/server/`. Sendinn and Cypress
still use `@mocks-server` with the routes in `mocks/mocks/routes/`.

## FyllUt: spec folders and endpoint overrides

Each spec has its own folder with the mock data it needs:

```text
packages/fyllut/playwright/e2e/your-information/
  your-information.spec.ts
  forms/
    yourinformation.ts   one file per form, named after its form path
  mocks.ts               forms, drafts and named endpoint variants for this spec
  expected.ts            large expected upstream request payloads (optional)
```

`mocks.ts` exports `defineSpecMocks({ forms, drafts, endpoints })`:

```ts
export default defineSpecMocks({
    forms: [{ form: yourInformationForm(), translations: yourInformationTranslations() }],
    endpoints: {
        'innsending.prefillData': {
            'foreign-address': { json: prefillData({/* ... */}) },
        },
    },
});
```

- Every form path starts with the folder name without separators. The form in
  `data-fetcher/` is `datafetcher`. The server refuses to start when a path
  breaks this rule, or when two spec folders define the same form path or draft
  ID.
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
  type-checks them.
- Override an endpoint in a test with `mockEndpoint(endpointId, override)`
  before the action that triggers the call. The endpoint IDs are the keys in
  `mocks/server/endpoints/endpointIds.ts`. When a test gets a 501, the backend
  calls an endpoint the server does not know. `mocks/server/README.md`
  describes how to add it.
    - Pass an inline override only for a status, a delay or empty data:
      `{ status: 500 }`, `{ delayMs: 400 }`, `{ json: [] }` or `{ json: {} }`.
      The `InlineMockResponse` type rejects anything else.
    - Pass a named variant defined under `endpoints[endpointId]` in the spec's
      `mocks.ts` for every response with content, such as an error body the
      backend reads, text, headers or a custom handler function:
      `await mockEndpoint('innsending.prefillData', 'foreign-address')`.
    - Leave out an error body the backend does not read. `{ status: 500 }`
      gives an empty body.
    - Pass `'default'` to remove an override mid-test and fall back to the
      endpoint's default response. Variant names in `mocks.ts` cannot be
      `'default'`.
    - Multiple `mockEndpoint` calls compose independently: overriding one
      endpoint leaves other overrides in place.
- A variant in `mocks.ts` is a `MockResponse`, which accepts `status`, `json`,
  `text`, `headers` and `delayMs`. A response with only `delayMs` delays the request and then gives the default
  response.
- The server answers in this order: an active override for the endpoint, then
  the default response for the endpoint. A request that no endpoint handles
  gets 501, and the server log names the path.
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
      it from a named variant under `endpoints['innsending.prefillData']`.
    - `coverPageBody(form, { ... })` takes the form number and theme from the
      form. Write the values the app computes, such as titles and attachment
      lists, in `expected.ts` or the spec. A builder that computes them with the
      production logic would make the test pass whatever the app sends.
- Seeded `forms` and `drafts` are copied into mutable per-test state. Drafts
  created, updated or deleted during a test belong to that worker's server and
  are reset to the seeded catalogue before the next test.
- The server serves only the forms from spec folders. The shared forms in
  `mocks/mocks/routes/formio-api.ts` are for Cypress and Sendinn, which use
  `@mocks-server`.
- Run `pnpm --dir mocks exec tsx server/index.ts --specs packages/fyllut/playwright/e2e --check` to check the mock
  data without starting servers.

An automatic fixture restores seeded forms and drafts and clears endpoint
overrides and recorded requests before each test. A test does not clean up
after itself.

Use `page.route` only to change a response between the browser and FyllUt's
own backend that no upstream response can produce. Prefer an upstream
response, so the test covers the backend too.

## FyllUt: upstream request assertions

The mock server records every handled upstream request in memory. Assert the
body sent by the backend directly in the test with `expectMockRequest`:

```ts
await expectMockRequest('innsending.submitNologin', expectedSubmission);
```

- `expectMockRequest(endpointId, expectedBody, options?)` polls the mock server
  until the request is recorded, asserts the body, and returns the
  `RecordedRequest` so you can also assert headers, query parameters or absent
  keys (for example `expect(request.body).not.toHaveProperty('bruker')`).
- Partial matching (`toMatchObject`) is the default, so dynamic fields such as
  generated IDs or timestamps need no exclude list. Pass `{ strict: true }` to
  require an exact match (`toEqual`).
- By default, `expectMockRequest` expects exactly one recorded request for the
  endpoint. The fixture checks again when the test ends, so a duplicate that
  arrives later, for example from a double click, also fails the test. Pass
  `{ nth: 0 }` (0-based index) when a test triggers the same endpoint multiple
  times, or call `await clearMockRequests()` before an action to inspect only
  the new requests.
- Keep small expected objects inline in the spec. Place large expected payloads
  in a sibling `expected.ts` file next to the spec.
- Write the expected body with a builder from `@mocks/builders` when one
  exists, and write out the values the test checks.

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
- Sendinn moves to the spec server in #2389. Until then, a new Sendinn
  spec may add a variant. The testing skill has the rules for Cypress.
