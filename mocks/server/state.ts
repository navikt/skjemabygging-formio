import type { Catalogue, MockDraft, ServerState, StateSnapshot } from './types';

const createState = (): ServerState => ({ overrides: new Map(), drafts: new Map() });

const resetState = (state: ServerState) => {
  state.scenario = undefined;
  state.overrides.clear();
  state.drafts.clear();
};

const activateScenario = (state: ServerState, catalogue: Catalogue, id: string) => {
  state.scenario = catalogue.scenarios.get(id);
  return !!state.scenario;
};

const toSnapshot = (state: ServerState): StateSnapshot => ({
  scenario: state.scenario?.id,
  overrides: [...state.overrides],
  drafts: [...state.drafts.values()],
});

/** Restores a snapshot after a reload. Returns a warning when the active scenario no longer exists. */
const restoreSnapshot = (state: ServerState, catalogue: Catalogue, snapshot: StateSnapshot) => {
  snapshot.overrides.forEach(([id, response]) => state.overrides.set(id, response));
  snapshot.drafts.forEach((draft: MockDraft) => state.drafts.set(draft.innsendingsId, draft));
  if (snapshot.scenario && !activateScenario(state, catalogue, snapshot.scenario)) {
    return `Scenario ${snapshot.scenario} no longer exists and was cleared`;
  }
  return undefined;
};

export { activateScenario, createState, resetState, restoreSnapshot, toSnapshot };
