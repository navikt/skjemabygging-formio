import { Router } from 'express';
import { endpointIds, isEndpointId } from './endpoints';
import { activateScenario, resetState, toSnapshot } from './state';
import type { Catalogue, MockResponse, ServerState } from './types';

const responseKeys = ['status', 'json', 'text', 'headers', 'delayMs', 'expectBody'];

const isMockResponse = (value: unknown): value is MockResponse =>
  !!value &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).every((key) => responseKeys.includes(key)) &&
  ((value as MockResponse).status === undefined || Number.isInteger((value as MockResponse).status));

/**
 * The fixtures and the terminal commands in bin/start.mjs use these routes to pick scenarios and responses.
 * POST /reset clears the scenario, the overrides and the drafts saved during the run.
 */
const createAdminRouter = ({ catalogue, state }: { catalogue: Catalogue; state: ServerState }) => {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.status(200).send('ok');
  });

  router.get('/catalogue', (_req, res) => {
    res.json({
      forms: [...catalogue.forms.values()].map(({ form, owner }) => ({ path: form.path, title: form.title, owner })),
      drafts: [...catalogue.drafts.values()].map(({ draft, owner }) => ({ innsendingsId: draft.innsendingsId, owner })),
      scenarios: [...catalogue.scenarios.values()].map(({ id, owner }) => ({ id, owner })),
      endpoints: endpointIds,
    });
  });

  router.get('/state', (_req, res) => {
    res.json(toSnapshot(state));
  });

  router.post('/reset', (_req, res) => {
    resetState(state);
    res.status(204).end();
  });

  router.put('/scenario', (req, res) => {
    const id = req.body?.id;
    if (typeof id !== 'string' || !activateScenario(state, catalogue, id)) {
      res.status(404).json({ message: `Unknown scenario ${id}`, scenarios: [...catalogue.scenarios.keys()] });
      return;
    }
    res.status(204).end();
  });

  router.delete('/scenario', (_req, res) => {
    state.scenario = undefined;
    res.status(204).end();
  });

  router.put('/endpoints/:id', (req, res) => {
    const { id } = req.params;
    if (!isEndpointId(id)) {
      res.status(404).json({ message: `Unknown endpoint ${id}`, endpoints: endpointIds });
      return;
    }
    if (!isMockResponse(req.body)) {
      res.status(400).json({ message: `The body must be an object with only these keys: ${responseKeys.join(', ')}` });
      return;
    }
    state.overrides.set(id, req.body);
    res.status(204).end();
  });

  router.delete('/endpoints/:id', (req, res) => {
    const { id } = req.params;
    if (isEndpointId(id)) state.overrides.delete(id);
    res.status(204).end();
  });

  router.delete('/endpoints', (_req, res) => {
    state.overrides.clear();
    res.status(204).end();
  });

  return router;
};

export { createAdminRouter };
