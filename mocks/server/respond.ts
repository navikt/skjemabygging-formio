import type { Request, Response } from 'express';
import { compareBodies } from './compareBodies';
import type { EndpointId } from './endpoints';
import type { DefaultContext, Endpoint } from './endpoints/endpoint';
import type { EndpointMock, MockResponse } from './types';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const hasResponse = ({ status, json, text }: MockResponse) =>
  status !== undefined || json !== undefined || text !== undefined;

const sendMockResponse = async (mock: MockResponse, req: Request, res: Response, sendDefault: () => Promise<void>) => {
  if (mock.delayMs) await wait(mock.delayMs);
  if (mock.expectBody) {
    const mismatches = compareBodies(req.body, mock.expectBody.body, mock.expectBody.exclude);
    if (mismatches.length) {
      console.error(
        `${req.method} ${req.path}: unexpected request body at ${mismatches.map(({ path }) => path).join(', ')}`,
      );
      res.status(400).json({ message: 'Bad Request: Verification of request body failed', mismatches });
      return;
    }
  }
  if (!hasResponse(mock)) {
    await sendDefault();
    return;
  }
  res.status(mock.status ?? 200);
  if (mock.headers) res.set(mock.headers);
  if (mock.json !== undefined) res.json(mock.json);
  else if (mock.text !== undefined) res.type('text/plain').send(mock.text);
  else res.end();
};

/** Picks the response: a single-endpoint override first, then the active scenario, then the endpoint default. */
const findMock = (id: EndpointId, { state }: DefaultContext): { mock?: EndpointMock; source: string } => {
  const override = state.overrides.get(id);
  if (override) return { mock: override, source: 'override' };
  const scenarioMock = state.scenario?.scenario[id];
  if (scenarioMock) return { mock: scenarioMock, source: `scenario ${state.scenario?.id}` };
  return { source: 'default' };
};

const respond = async (id: EndpointId, endpoint: Endpoint, req: Request, res: Response, context: DefaultContext) => {
  const sendDefault = async () => endpoint.respond(req, res, context);
  const { mock, source } = findMock(id, context);
  res.locals.mockSource = source;
  if (!mock) await sendDefault();
  else if (typeof mock === 'function') await mock(req, res, { ...context, sendDefault });
  else await sendMockResponse(mock, req, res, sendDefault);
};

export { respond };
