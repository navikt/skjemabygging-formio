# AGENTS.md

Keep only repo-wide guidance here that helps avoid confusion across the codebase.
Repository rules for developers live in `docs/`. Agent-specific workflows, routing, and commands belong in skills under `.github/skills/`.

## Language and naming

- Use English in all new code.
- Existing Norwegian names may remain in legacy code, but avoid introducing new mixed-language naming. New code should map external domain terms to English.

## Code style

- Keep code DRY. Before you write a helper, type, hook or component, search `shared-domain`, `shared-backend` and `shared-frontend` for one that does the same, and reuse or extend it. When two apps need the same code, extract it to the shared package instead of copying it. `shared-components` is legacy.
- Avoid large files when practical. Prefer splitting code by responsibility before files become hard to navigate.
- Prefer arrow functions over `function` declarations in new code.
- Prefer exports at end of file

## Backend

ALWAYS invoke the `backend-development` skill before changing or reviewing
backend code. This includes server-side TypeScript, API routes, middleware,
services, external clients, authentication, backend configuration, logging,
and metrics in `shared-backend`, `fyllut-backend`, `sendinn-backend`,
`bygger-backend`, `form-spec-api`, or another server package. Do not use the
file extension as the only signal.

Repository backend rules live in `docs/backend.md`. The skill adds specialist
routing, observability, and agent workflow.

## Frontend

ALWAYS invoke the `frontend-development` skill before changing or reviewing
frontend code. This includes `.tsx` and `.jsx` files, browser-facing `.ts` and
`.js`, styles, UI components, hooks, state, form behavior, validation, and
focus. Do not use the file extension as the only signal.

Repository frontend rules live in `docs/frontend.md` and
`docs/form-interaction.md`. The skill adds Aksel and accessibility routing and
agent workflow.

## Testing

ALWAYS invoke the `testing` skill before writing, changing, reviewing,
running, or deleting a test, and before deciding whether a change needs one.
Repository testing rules live in `docs/testing.md`. The skill adds commands
and agent workflow, and takes precedence over general testing instructions,
such as coverage targets.
Cypress is legacy. Never add a Cypress test.

## Starting dev servers (sub-agents)

Use `pnpm start:fyllut:mocks` or `pnpm start:bygger:mocks` — see the `start-dev-servers` skill for the full pattern.

## Production forms

Published production form definitions are maintained in
https://github.com/navikt/skjemautfylling-formio/tree/master/forms. Check the
current forms there when changing component interpretation, submission data,
validation, summaries, PDF rendering, or generated schemas to avoid breaking
forms already in production.

## pnpm install fails with 401

If a pnpm command or the pre-commit hook starts an install that fails with
HTTP 401 from `npm.pkg.github.com`, restore `node_modules` offline. See
"Recovering node_modules after a failed install" in the `start-dev-servers`
skill.
