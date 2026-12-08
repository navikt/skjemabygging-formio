import type { EndpointId } from './endpoints/endpointIds';
import type { Catalogue, MockDraft, MockForm, MockResponse, ServerState, StateSnapshot } from './types';

const seedForms = (catalogue: Catalogue): Map<string, MockForm> =>
  new Map([...catalogue.forms.entries()].map(([path, { form, translations }]) => [path, { form, translations }]));

const seedDrafts = (catalogue: Catalogue): Map<string, MockDraft> =>
  new Map([...catalogue.drafts.entries()].map(([id, { draft }]) => [id, draft]));

const createState = (catalogue: Catalogue): ServerState => ({
  forms: seedForms(catalogue),
  drafts: seedDrafts(catalogue),
  overrides: new Map(),
  requests: [],
});

const resetState = (state: ServerState, catalogue: Catalogue) => {
  state.forms = seedForms(catalogue);
  state.drafts = seedDrafts(catalogue);
  state.overrides.clear();
  state.requests = [];
};

const activateEndpointVariant = (state: ServerState, catalogue: Catalogue, endpoint: EndpointId, variantId: string) => {
  const variant = catalogue.endpoints.get(endpoint)?.get(variantId);
  if (!variant) return false;
  state.overrides.set(endpoint, { kind: 'variant', variant });
  return true;
};

const setInlineOverride = (state: ServerState, endpoint: EndpointId, response: MockResponse) => {
  state.overrides.set(endpoint, { kind: 'inline', response });
};

const toSnapshot = (state: ServerState, catalogue: Catalogue): StateSnapshot => ({
  overrides: [...state.overrides.entries()].map(([id, override]) => [
    id,
    override.kind === 'variant' ? { variant: override.variant.id } : override.response,
  ]),
  // Only carry runtime-created or runtime-modified drafts across a --watch reload so edits to seeded mocks take effect.
  drafts: [...state.drafts.values()].filter((draft) => catalogue.drafts.get(draft.innsendingsId)?.draft !== draft),
});

/** Restores a snapshot after a reload. Returns warnings for any endpoint variants that no longer exist. */
const restoreSnapshot = (state: ServerState, catalogue: Catalogue, snapshot: StateSnapshot) => {
  const warnings: string[] = [];
  snapshot.overrides.forEach(([id, entry]) => {
    if ('variant' in entry && typeof entry.variant === 'string') {
      if (!activateEndpointVariant(state, catalogue, id, entry.variant)) {
        warnings.push(`Endpoint variant ${id} -> ${entry.variant} no longer exists and was cleared`);
      }
    } else {
      setInlineOverride(state, id, entry as MockResponse);
    }
  });
  snapshot.drafts.forEach((draft: MockDraft) => state.drafts.set(draft.innsendingsId, draft));
  return warnings.length ? warnings.join('\n') : undefined;
};

export { activateEndpointVariant, createState, resetState, restoreSnapshot, setInlineOverride, toSnapshot };
