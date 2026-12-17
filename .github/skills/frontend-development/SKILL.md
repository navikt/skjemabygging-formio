---
name: frontend-development
description: >-
    Mandatory repository guidance for every frontend change or review. Always use
    for browser code, styles, UI components, hooks, state, forms, validation,
    focus, and accessibility in fyllut, sendinn, bygger, or shared frontend
    packages.
---

# Frontend development

Read [docs/frontend.md](../../../docs/frontend.md) first. It holds the rules
for package direction, styling, accessibility, form components, host services,
and logging. Use this skill before investigating, planning, editing, or
reviewing frontend behavior. The rules in `docs/frontend.md`,
`docs/form-interaction.md`, and this skill are repository defaults, not
questions for the user.

A `.ts` extension alone does not make backend code frontend work.

## Aksel and accessibility

Consult `aksel-agent` before choosing or changing an Aksel component, token,
layout, or interaction. It must use current Aksel documentation; do not rely on
remembered APIs.

Describe affected accessibility behavior as observable acceptance criteria.

## Forms

Read [docs/form-interaction.md](../../../docs/form-interaction.md) for changes
to inputs, formatting, validation, errors, conditional visibility, navigation,
or focus. Apply those defaults without asking unless the requirement
intentionally changes them.

## Testing

Load the `testing` skill for every test change. It decides what gets a
Playwright test and what gets a Vitest test.

## Asking and exceptions

Check `docs/frontend.md`, `docs/form-interaction.md`, this skill, nearby
behavior, and current Aksel documentation before asking the user. Ask only
about product behavior or a deliberate exception.

For an exception, explain the default, confirm the intended change, record its
scope, and add tests that distinguish it from the default.

## Maintaining this skill

Add a rule only when it is approved, cross-cutting, stable, and supported by
repository evidence or a validated prototype. Put repository rules in
`docs/frontend.md` or `docs/form-interaction.md`, and agent-only guidance in
this skill. Do not add feature-specific or temporary decisions. Show the exact
wording and require explicit approval.
