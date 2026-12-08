---
name: start-dev-servers
description: >-
    Start fyllut or bygger dev servers on automatically allocated free ports.
    Use this when you need to run dev servers without port conflicts, e.g. to
    verify a feature in a running instance or run a legacy Cypress spec.
---

# Starting dev servers

## Commands

### Fyllut

- AI/dev-server flow: `pnpm start:fyllut:mocks -- --no-runtime-config`
- User flow that writes the Cypress runtime config: `pnpm start:fyllut:mocks`

Starts:

- mocks server
- fyllut-backend
- fyllut frontend

### Fyllut with the spec mock server

`pnpm start:fyllut:mocks-new` starts the spec mock server in `mocks/server/`
instead of `@mocks-server`. It serves only the forms, drafts and endpoint
variants from the `mocks.ts` files in `packages/fyllut/playwright/e2e/`.

- The command sets `FEATURE_NEW_RENDER_FORMS='*'`, so every form uses the new
  renderer. The spec server does not mock the endpoints that only the old
  renderer calls.
- The mock server reloads when a file in a spec folder, `mocks/builders` or
  `mocks/server` changes. Active endpoint overrides and drafts saved during the
  run survive the reload. When the new data has an error, the server prints it
  and keeps the last valid data.
- The output has `FYLLUT_MOCK_ADMIN_URL` instead of `FYLLUT_MOCK_ADMIN_PORT`,
  and the command writes no Cypress runtime config.
- The terminal takes mock commands. Type `help` for the list:
  `list`, `endpoints`, `state`, `requests [endpoint]`,
  `use <endpoint> <variant>`, `set <endpoint> <status> [json]`,
  `unset <endpoint>`, `clear` and `reset`. `reset` restores seeded forms and
  drafts and clears overrides and recorded requests.
- A sub-agent without a terminal sends the same requests to the admin API:
  `curl -X PUT -H 'content-type: application/json' -d '{"variant":"<spec>/<name>"}' $FYLLUT_MOCK_ADMIN_URL/endpoints/<endpointId>`
  or `-d '{"status":500}'` for an inline override.
- `pnpm mocks:fyllut:new` starts only the spec mock server, on port 3300,
  with reload and the same mock commands. Developers use it with their own
  `pnpm start:fyllut` and `.env`. Agents use `pnpm start:fyllut:mocks-new`,
  which picks free ports.

### Bygger

- AI/dev-server flow: `pnpm start:bygger:mocks -- --no-runtime-config`
- User flow that writes the Cypress runtime config: `pnpm start:bygger:mocks`

Starts:

- bygger-backend
- bygger frontend

## Pattern

```
# 1. Start in async bash mode
bash (async): pnpm start:fyllut:mocks -- --no-runtime-config

# 2. Read output — ALWAYS WAIT UNTIL `START_PID` appears before proceeding
#   FYLLUT_MOCK_URL=http://127.0.0.1:3042
#   FYLLUT_MOCK_ADMIN_PORT=3043
#   FYLLUT_BACKEND_URL=http://127.0.0.1:3044
#   FYLLUT_FRONTEND_URL=http://127.0.0.1:3045/fyllut
#   START_PID=12345

# 3. Open FYLLUT_FRONTEND_URL, or run a legacy Cypress spec as in the testing skill

# 4. Stop all servers (no permission prompt)
bash: kill <START_PID>
```

For bygger, use the same pattern. The output has `BYGGER_BACKEND_URL`,
`BYGGER_FRONTEND_URL` and `START_PID`.

Playwright starts its own servers. Do not start servers before a Playwright
run.

## When to use this skill vs. the preview flow

**Use this skill (dev-server flow) for manual checks and legacy Cypress runs.** It starts real servers with the current source code. No build step is required.

Do NOT reach for `pnpm preview:fyllut` / `pnpm mocks:fyllut:no-cli` as an alternative — that flow requires a manual build first, the servers are not port-conflict safe, and they are harder to manage as background processes.

## Recovering node_modules after a failed install

Some `@navikt` packages come from GitHub Packages (`npm.pkg.github.com`). In
an environment without GitHub Packages credentials, such as an agent sandbox,
any install that needs to download a package fails with HTTP 401. pnpm then
leaves `node_modules` empty.

pnpm starts an install on its own when `node_modules` does not match the
lockfile, also from `pnpm <script>` and from the pre-commit hook
(`pnpm lint:staged`). This happens after switching to a branch with a
different `pnpm-lock.yaml`.

To restore `node_modules` without network access, install from the local
store:

```bash
pnpm install --offline --frozen-lockfile --store-dir "$HOME/Library/pnpm/store"
```

- `$HOME/Library/pnpm/store` is the default store on macOS. On Linux it is
  `$HOME/.local/share/pnpm/store`.
- Pass `--store-dir` explicitly. A sandbox can point pnpm at an empty store,
  for example `.pnpm-store/` in the repository.
- If the offline install reports a missing package, the store does not have
  it. Ask the user to run `pnpm install`.

Run this after switching branches and before the next `pnpm` command or
commit. Do not retry the online install, because it wipes `node_modules`
again.

## Notes

- `kill <START_PID>` is preferred over `stop_bash` — no user permission prompt required.
- `START_PID` is printed **last and is the only reliable ready marker** — never run tests without confirming this marker has appeared.
- Killing `START_PID` triggers launcher cleanup of the child processes it started.
- `-- --no-runtime-config` keeps AI-started servers from creating or deleting `.runtime/cypress.mocks.json`; omit it for normal user/Cypress flows that should manage runtime config.
- `pnpm` forwards the separator literally, so keep the command in the `pnpm start:*:mocks -- --no-runtime-config` form for the AI/dev-server flow.
