# Frontend development

Rules for browser-facing TypeScript and JavaScript, TSX/JSX, styles, and UI
state across `packages/shared-frontend`, `fyllut`, `sendinn`, and `bygger`.

## Package direction

- Put reusable UI, hooks, frontend services, and form behavior in
  `packages/shared-frontend`.
- Put host-independent app shell code (config provider, error pages, logger,
  HTTP client, layout container, and language helpers) in
  `packages/shared-frontend/src/app`. Keep it independent of `fyllut`,
  `sendinn`, and legacy `shared-components`.
- Keep `packages/shared-frontend/src/components` generic and independent of
  form-definition configuration and fyllut-specific flow, submission, routing,
  or application code. Bind reusable controls through generic state paths and
  presentational props.
- Keep `packages/shared-frontend/src/form-components` for thin form-definition
  adapters. Keep separate input and summary adapters when that parallel
  structure clarifies the mapping, co-locate them by component type, and keep
  their registries aligned (PDF adapters live in
  `packages/shared-backend/src/form-components`).
- Keep `packages/shared-frontend/src/fyllut` for fyllut-specific orchestration,
  routing, submission, wizard behavior, and host integration. Keep this flow
  hostable by both fyllut and bygger.
- Keep `packages/shared-frontend/src/sendinn` for Sendinn-specific
  orchestration, in the same way as `src/fyllut`. `fyllut` and `sendinn` never
  import from each other.
- Put flow behavior that both apps use, such as page layout, summary and focus
  handling, in `packages/shared-frontend/src/form-flow`. When one app needs
  code from the other, move it there instead of copying it.
- Dependencies may point from `fyllut`, `sendinn`, and `form-flow` to generic
  `components` and `app`, never the reverse. Keep application-specific behavior
  in `packages/fyllut`, `packages/sendinn`, or `packages/bygger`.
- Treat `packages/shared-components` as legacy. Extend it only when changing a
  legacy flow that cannot reasonably be moved first.
- Reuse shared behavior before adding another path. Keep form-definition
  adapters thin.
- When composing shared-frontend UI, use `src/components` wrappers for form
  controls and wrapped widgets (`TextField`, `Select`, `DatePicker`, `Alert`,
  `Accordion`, `ReadMore`, etc.) instead of importing those Aksel components
  directly. Add or extend a generic shared component first when needed. Direct
  imports of Aksel layout and typography primitives (`Box`, `VStack`, `HStack`,
  `Heading`, `BodyShort`, `Button`, `FormSummary`, `Provider`, `Link`) are
  fine.

## Styling

- Use CSS Modules for all new frontend styling and in new frontend packages.
  Treat JSS (`react-jss`, `makeStyles`, and `createUseStyles`) as legacy; do not
  introduce it in new code. When changing existing JSS-based styling, migrate
  the affected styles to CSS Modules when reasonably scoped.

## Aksel and accessibility

Use Aksel for user-facing UI.

- Target the latest finalized WCAG Recommendation at level AA, currently WCAG
  2.2 AA. Do not treat working drafts, including WCAG 3.0, as required unless
  explicitly adopted.
- Use semantic elements, meaningful accessible names, visible labels, and
  keyboard-operable actions.
- Do not use placeholders as labels or instructions.
- Do not communicate state, errors, or results through color alone.
- Preserve focus during ordinary updates. Move it only for navigation, dialogs,
  or error recovery.
- Keep the UI usable with zoom, reflow, keyboard navigation, and assistive
  technology.
- Do not override Aksel internals.
- Automate stable UI behavior in browser tests, and verify outcomes that
  browser tests cannot check manually, such as screen-reader announcements or
  reflow.

## Forms

See [form interaction, validation, and formatting](form-interaction.md) for the
new renderer's defaults on errors, focus, formatting, and conditional fields.

- When adding or changing a form component, preserve parity across editable
  input, validation, summary, PDF, autosave, and submission behavior.
- Every component exposes only its own narrow validation type; never inherit or
  accept a broad `ValidationRules`/`FieldValidationProp`. `required` is always
  a direct public prop, never a member of a validation object. Semantic
  components own their intrinsic rules and formatting, while generic
  components expose only their approved contextual/authored constraints.
  `TextField` remains the established generic text component and supports only
  approved text constraints, including `coverPageValue`, never unrelated rules
  such as `postalCode`.
- Keep intrinsic rule builders pure and colocated with their components. Both
  the rendered input and `page-validation/validationFieldsRegistry.ts` must
  call the same builder; adapters must not duplicate intrinsic rules.
- Semantic components select a centralized `formatKey` when they own a
  non-default input/submission format. `InternalTextField` applies the
  selected formatter while typing, on blur, and when synchronizing state; it
  must not infer formatting from validation rules.

## Host services, content, and logging

- Give shared components HTTP and other host dependencies through adapters,
  context, or props. Do not add direct `fetch`, `window`, or hard-coded
  `/fyllut` dependencies. Existing cases are migration debt; do not extend them.
- When a host app extends `SharedFrontendConfig`, wrap `useAppConfig<...>()`
  in a typed hook such as `useFyllutAppConfig` instead of repeating the type
  parameter in components. Apps that use plain `SharedFrontendConfig` (such as
  Sendinn) call `useAppConfig()` directly.
- Load data intrinsic to a reusable component through `RuntimeServices`. Keep
  form-definition-specific request parameters and submission metadata in the
  corresponding `form-components` adapter.
- Route user-facing form text through the shared language and translation
  context. Do not hard-code display text in reusable components.
- Sanitize form-authored or translated HTML with the existing helper before
  passing it to `dangerouslySetInnerHTML`. Do not add another sanitizer.
- Preserve entered values after failed validation or navigation.
- Do not log form answers, personal data, tokens, or other sensitive values.
- Use the existing frontend logger for reportable failures instead of adding
  console logging.
