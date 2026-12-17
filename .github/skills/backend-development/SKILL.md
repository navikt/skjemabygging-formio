---
name: backend-development
description: >-
    Mandatory repository guidance for every backend change or review. Always use
    for server code, API routes, middleware, services, external clients,
    authentication, configuration, logging, and metrics.
---

# Backend development

Read [docs/backend.md](../../../docs/backend.md) first. It holds the rules for
package direction, outbound API integrations, HTTP boundaries, errors,
security, and observability. Use this skill before investigating, planning,
editing, or reviewing backend behavior. The rules in `docs/backend.md` and this
skill are repository defaults, not questions for the user.

A `.ts` extension alone does not make browser code backend work.

## Specialists

Consult:

- the `nav-auth` skill for Azure AD, TokenX, ID-porten, Maskinporten, JWT
  validation, identities, and token exchange;
- the `nais` skill for Nais, GCP, deployment, and platform configuration;
- the `observability-setup` skill for metrics, tracing, and alerts, and the
  `observability-debugging` skill for Grafana, logs, and traces;
- `security-champion-agent` for threat modelling, security architecture,
  compliance, and privacy.

Use the dedicated security-review workflow when asked to find exploitable
vulnerabilities.

## Testing

Load the `testing` skill for every test change. It decides which backend
behavior gets a Vitest test and which gets a Playwright test through the app.

## Asking and exceptions

Check `docs/backend.md`, this skill, nearby code and tests, current contracts,
and specialist guidance before asking the user. Ask only about product
behavior, endpoint-specific contracts, meaningful trade-offs, or deliberate
exceptions.

For an exception, explain the default, confirm the intended change, record its
compatibility effect, and add tests that distinguish it from the default.

## Maintaining this skill

Add a rule only when it is approved, cross-cutting, stable, and supported by
repository evidence. Put repository rules in `docs/backend.md` and agent-only
guidance in this skill. Do not add endpoint-specific, feature-specific, or
temporary decisions. Show the exact wording and require explicit approval.
