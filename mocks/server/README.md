# Scenario mock server

A mock server for the upstream services our backends call: forms-api,
innsending-api, kodeverk, register data, PDF services, token endpoints and
logging. Playwright tests and manual runs use it. Today FyllUt uses it. Cypress
and Sendinn still use `@mocks-server` with the routes in `mocks/mocks/routes/`.

## Run

- An app's Playwright fixtures start one server for each worker. Tests need no
  setup, and tests that use scenarios run in parallel without locks.
- `pnpm start:fyllut:mocks-new [--scenario <spec folder>/<scenario>]` runs
  FyllUt by hand against the same mock data. The `start-dev-servers` skill
  lists the terminal commands.
- `pnpm mocks:fyllut:new [--port <port>] [--scenario <spec folder>/<scenario>]`
  starts only the mock server, on port 3300 like `pnpm mocks:fyllut`. Start
  FyllUt yourself, for example with `pnpm start:fyllut` and the mock URLs in
  your `.env`. The server reloads on changes, and the terminal takes the same
  mock commands. The admin API is on the same port, under `/__admin`.
  `bin/scenario-mocks.mjs <app>` starts the server for another app with spec
  folders in `packages/<app>/playwright/e2e`.
- `pnpm --dir mocks exec tsx server/index.ts --specs <dir> --check` loads the
  mock data, prints every problem and exits.

## Mock data

Mock data lives next to the spec that uses it, not in this folder:

```text
packages/<app>/playwright/e2e/data-fetcher/
  data-fetcher.spec.ts
  form.ts
  mocks.ts
```

```ts
const form = dataFetcherForm();

export default defineSpecMocks({
    forms: [{ form, translations: dataFetcherTranslations() }],
    drafts: [draft(form, { innsendingsId: '<uuid>', submission: { data: {} } })],
    scenarios: {
        'no-activities': { 'registerData.activities': { json: [] } },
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
for form paths, drafts and scenarios are in the "Mock server" section of the
`playwright-best-practices` skill.

## Several apps

The endpoints describe the upstream services, not the app that calls them.
All apps share them. Each app has its own mock data in
`packages/<app>/playwright/e2e`, and `bin/app-server-config.mjs` passes that
folder to `--specs`. Each app therefore runs its own server, and scenario ids
only need to be unique within one app.

To move an app to this server, set `mockServer: 'scenario'` in its server
config and add the endpoints it calls that are not in `endpoints/` yet.

## How the server answers

1. An override set from the terminal or the admin API.
2. The active scenario.
3. The default response for the endpoint, from `endpoints/`.
4. 501 with the method and path, when no endpoint matches the request.

A response with only `expectBody` or `delayMs` checks or delays the request
and then gives the default response.

## When to change this folder

Change the code here only when the mock server itself must answer differently:

- **A backend calls a new upstream endpoint.** The test gets a 501, and
  the server log shows `No mock for <method> <path>`. Add the endpoint to the
  service folder in `endpoints/`. Its key becomes the endpoint id that
  scenarios use. A new service gets a new folder, added to
  `endpoints/index.ts`.
- **A default response must change for every test.** Change it in the service
  folder. A response that only some tests need belongs in a scenario.
- **A scenario needs a kind of response that `MockResponse` in `types.ts`
  cannot express.** A scenario can also use a function, which gets the request,
  the response and `sendDefault`. Prefer that before you extend `MockResponse`.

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
and the `json`, `noContent` and `notFound` helpers. `index.ts` merges the
services and gives the endpoint ids.

## Files

| File                 | Purpose                                                     |
| -------------------- | ----------------------------------------------------------- |
| `index.ts`           | Command line: `--port`, `--scenario`, `--watch`, `--check`. |
| `app.ts`             | Express app, request log and the 501 fallback.              |
| `catalogue.ts`       | Loads every `mocks.ts` and checks the rules.                |
| `respond.ts`         | Picks the override, the scenario or the default response.   |
| `state.ts`           | Active scenario, overrides and drafts saved during the run. |
| `admin.ts`           | Admin API under `/__admin`.                                 |
| `watch.ts`           | Reloads in manual runs and keeps the last valid data.       |
| `compareBodies.ts`   | Compares request bodies for `expectBody`.                   |
| `defineSpecMocks.ts` | Typed default export for `mocks.ts`.                        |
| `endpoints/`         | One folder for each upstream service. See "Endpoints".      |

## Admin API

The Playwright fixtures and the terminal commands use these routes.

| Route                           | Effect                                                        |
| ------------------------------- | ------------------------------------------------------------- |
| `GET /__admin/health`           | Answers 200 when the server is ready.                         |
| `GET /__admin/catalogue`        | Forms, drafts, scenarios and endpoint ids.                    |
| `GET /__admin/state`            | Active scenario, overrides and saved drafts.                  |
| `POST /__admin/reset`           | Removes the scenario, the overrides and the saved drafts.     |
| `PUT /__admin/scenario`         | Activates the scenario in the body: `{ "id": "<scenario>" }`. |
| `DELETE /__admin/scenario`      | Clears the active scenario.                                   |
| `PUT /__admin/endpoints/:id`    | Overrides one endpoint with a `MockResponse` body.            |
| `DELETE /__admin/endpoints/:id` | Removes the override for one endpoint.                        |
| `DELETE /__admin/endpoints`     | Removes all overrides.                                        |
