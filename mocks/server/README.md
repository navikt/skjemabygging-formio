# Spec mock server

A mock server for the upstream services our backends call: forms-api,
innsending-api, kodeverk, register data, PDF services, token endpoints,
Texas and logging. Playwright tests and manual runs use it. FyllUt and Sendinn
use it. Cypress still uses `@mocks-server` with the routes in
`mocks/mocks/routes/`.
The server gets its name from the spec folders it reads forms and mocks from.

## Run

- An app's Playwright fixtures start one server for each worker. Tests need no
  setup, and tests that override endpoints or assert recorded requests run in
  parallel without locks.
- `pnpm start:fyllut:mocks-new` runs FyllUt by hand against the same mock data,
  and `pnpm start:sendinn:mocks` runs Sendinn.
  The `start-dev-servers` skill lists the terminal commands.
- `pnpm mocks:fyllut:new [--port <port>]` starts only the mock server, on port
  3300 like `pnpm mocks:fyllut`. Start FyllUt yourself, for example with
  `pnpm start:fyllut` and the mock URLs in your `.env`. The server reloads on
  changes, and the terminal takes the same mock commands. The admin API is on
  the same port, under `/__admin`. `bin/spec-mocks.mjs <app>` starts the
  server for another app with spec folders in `packages/<app>/playwright/e2e`.
- `pnpm --dir mocks exec tsx server/index.ts --specs <dir> --check` loads the
  mock data, prints every problem and exits.

## Mock data

Mock data lives next to the spec that uses it, not in this folder:

```text
packages/<app>/playwright/e2e/data-fetcher/
  data-fetcher.spec.ts
  forms/
    datafetcher.ts
  mocks.ts
```

```ts
const form = dataFetcherForm();

export default defineSpecMocks({
    forms: [{ form, translations: dataFetcherTranslations() }],
    drafts: [draft(form, { innsendingsId: '<uuid>', submission: { data: {} } })],
    endpoints: {
        'innsending.prefillData': {
            'foreign-address': { json: prefillData({/* ... */}) },
        },
    },
});
```

`mocks/builders/form/` has the form and component builders. `mocks/builders/`
has typed builders for saved drafts (`draft`), prefill data (`prefillData`) and
cover page request bodies (`coverPageBody`). They use the
shared-domain types through a type-only import, so `mocks` has no package
dependency on shared-domain. `tsconfig.json` maps the package name to
`packages/shared-domain/src`. Spec folders import `@mocks/builders` and
`@mocks/builders/form` instead of long relative paths. The same file defines
both aliases, and tsx uses them when the server loads `mocks.ts`. An app's
Playwright tsconfig that type-checks `mocks.ts` files needs the same three
`paths` entries.

The server loads every `mocks.ts` under the folder given in `--specs` and
serves no other forms. The shared forms in `mocks/mocks/routes/formio-api.ts`
belong to `@mocks-server`. A new spec folder needs no change here. The rules
for form paths, drafts and endpoint variants are in
`.github/skills/testing/references/mock-server.md`.

## Several apps

The endpoints describe the upstream services, not the app that calls them.
All apps share them. Each app has its own mock data in
`packages/<app>/playwright/e2e`, and `bin/app-server-config.mjs` passes that
folder to `--specs`. Each app therefore runs its own server, and endpoint
variant names only need to be unique within one spec folder.

To move an app to this server, set `mockServer: 'spec'` in its server
config and add the endpoints it calls that are not in `endpoints/` yet.

## How the server answers

1. An override set through `mockEndpoint`, the terminal or the admin API.
2. The default response for the endpoint, from `endpoints/`.
3. 501 with the method and path, when no endpoint matches the request.

Every handled request is recorded in memory so tests can inspect it through
`GET /__admin/requests` and the `expectMockRequest` fixture. Seeded `forms`
and `drafts` are copied into per-test state so mutations stay isolated to one
test and reset between tests.

A response with only `delayMs` delays the request and then gives the default
response.

## When to change this folder

Change the code here only when the mock server itself must answer differently:

- **A backend calls a new upstream endpoint.** The test gets a 501, and
  the server log shows `No mock for <method> <path>`. Add the endpoint to the
  service folder in `endpoints/`. Its key becomes the endpoint id that
  `endpoints` variants, `mockEndpoint` and `expectMockRequest` use. A new
  service gets a new folder, added to `endpoints/index.ts` and
  `endpoints/endpointIds.ts`.
- **A default response must change for every test.** Change it in the service
  folder. A response that only some tests need belongs in `endpoints` inside
  `mocks.ts`. Only a status, a delay or empty data may go inline in
  `mockEndpoint`.
- **A variant needs a kind of response that `MockResponse` in `mockTypes.ts`
  cannot express.** A named variant in `mocks.ts` can also use a function,
  which gets the request, the response and `sendDefault`. Prefer that before
  you extend `MockResponse`.

## Endpoints

Each upstream service has a folder in `endpoints/`. The main file,
`<service>Endpoints.ts`, is a table with one entry for each endpoint id: the
method, the path and the default response. Read it to see what the server
answers for that service.

```ts
const innsendingApiEndpoints = {
    'innsending.getDraft': { method: 'get', path: `${fyllUt}/soknad/:innsendingsId`, respond: getDraft },
    'innsending.prefillData': { method: 'get', path: `${fyllUt}/prefill-data`, respond: json(prefillData()) },
} satisfies EndpointGroup;
```

A default response that needs more than one line goes in
`<service>Handlers.ts`. Format conversions between the stored mock data and
the upstream format go in `<service>Mappers.ts`. Data behind a default
response goes in `<service>/data/`. Copies of prod data, such as kodeverk and
global translations, stay JSON so they can be replaced with a new copy. Data
that tests vary gets a builder in `mocks/builders/`. `endpoint.ts` has the types
and the `json`, `noContent` and `notFound` helpers. `endpointIds.ts` lists the
endpoint ids without importing Express. `index.ts` merges the services.

## Files

| File                 | Purpose                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `index.ts`           | Command line: `--port`, `--watch`, `--check`.                    |
| `app.ts`             | Express app, request log and the 501 fallback.                   |
| `catalogue.ts`       | Loads every `mocks.ts` and checks the rules.                     |
| `respond.ts`         | Records requests and picks the override or the default response. |
| `state.ts`           | Mutable forms, drafts, endpoint overrides and recorded requests. |
| `admin.ts`           | Admin API under `/__admin`.                                      |
| `watch.ts`           | Reloads in manual runs and keeps the last valid data.            |
| `mockTypes.ts`       | Zero-dependency response and `RecordedRequest` types.            |
| `defineSpecMocks.ts` | Typed default export for `mocks.ts`.                             |
| `endpoints/`         | One folder for each upstream service. See "Endpoints".           |

## Admin API

The Playwright fixtures and the terminal commands use these routes.

| Route                               | Effect                                                                        |
| ----------------------------------- | ----------------------------------------------------------------------------- |
| `GET /__admin/health`               | Answers 200 when the server is ready.                                         |
| `GET /__admin/catalogue`            | Forms, drafts, endpoint variants and endpoint ids.                            |
| `GET /__admin/state`                | Active endpoint overrides and drafts saved during the run.                    |
| `POST /__admin/reset`               | Restores seeded forms and drafts, clears overrides and recorded requests.     |
| `PUT /__admin/endpoints/:id`        | Overrides one endpoint with `{ "variant": "<id>" }` or a `MockResponse` body. |
| `DELETE /__admin/endpoints/:id`     | Removes the override for one endpoint.                                        |
| `DELETE /__admin/endpoints`         | Removes all overrides.                                                        |
| `GET /__admin/requests[?endpoint=]` | Lists recorded requests, optionally filtered to one endpoint id.              |
| `DELETE /__admin/requests`          | Clears recorded requests.                                                     |
