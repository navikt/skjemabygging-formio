import { Router } from 'express';
import { endpointIds, isEndpointId } from './endpoints';
import { activateEndpointVariant, resetState, setInlineOverride, toSnapshot } from './state';
import type { Catalogue, MockResponse, ServerState } from './types';

const responseKeys = ['status', 'json', 'text', 'headers', 'delayMs'];

const isVariantBody = (value: unknown): value is { variant: string } =>
  !!value &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).length === 1 &&
  typeof (value as { variant?: unknown }).variant === 'string';

const isMockResponse = (value: unknown): value is MockResponse =>
  !!value &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).every((key) => responseKeys.includes(key)) &&
  ((value as MockResponse).status === undefined || Number.isInteger((value as MockResponse).status));

/**
 * The fixtures and the terminal commands in bin/start.mjs use these routes to override endpoints and inspect requests.
 * POST /reset restores seeded forms and drafts and clears endpoint overrides and recorded requests.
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
      variants: [...catalogue.endpoints.values()].flatMap((variants) =>
        [...variants.values()].map(({ endpoint, id, owner }) => ({ endpoint, id, owner })),
      ),
      endpoints: endpointIds,
    });
  });

  router.get('/state', (_req, res) => {
    res.json(toSnapshot(state, catalogue));
  });

  router.post('/reset', (_req, res) => {
    resetState(state, catalogue);
    res.status(204).end();
  });

  router.put('/endpoints/:id', (req, res) => {
    const { id } = req.params;
    if (!isEndpointId(id)) {
      res.status(404).json({ message: `Unknown endpoint ${id}`, endpoints: endpointIds });
      return;
    }
    if (isVariantBody(req.body)) {
      if (!activateEndpointVariant(state, catalogue, id, req.body.variant)) {
        const known = [...(catalogue.endpoints.get(id)?.keys() ?? [])];
        res.status(404).json({ message: `Unknown variant ${req.body.variant} for endpoint ${id}`, variants: known });
        return;
      }
      res.status(204).end();
      return;
    }
    if (!isMockResponse(req.body)) {
      res.status(400).json({
        message: `The body must be { variant } or an object with only these keys: ${responseKeys.join(', ')}`,
      });
      return;
    }
    setInlineOverride(state, id, req.body);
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

  router.get('/requests', (req, res) => {
    const endpoint = typeof req.query.endpoint === 'string' ? req.query.endpoint : undefined;
    if (endpoint !== undefined && !isEndpointId(endpoint)) {
      res.status(400).json({ message: `Unknown endpoint ${endpoint}`, endpoints: endpointIds });
      return;
    }
    const requests = endpoint ? state.requests.filter((entry) => entry.endpoint === endpoint) : state.requests;
    res.json(requests);
  });

  router.delete('/requests', (req, res) => {
    const endpoint = typeof req.query.endpoint === 'string' ? req.query.endpoint : undefined;
    if (endpoint !== undefined && !isEndpointId(endpoint)) {
      res.status(400).json({ message: `Unknown endpoint ${endpoint}`, endpoints: endpointIds });
      return;
    }
    state.requests = endpoint ? state.requests.filter((entry) => entry.endpoint !== endpoint) : [];
    res.status(204).end();
  });

  return router;
};

export { createAdminRouter };
