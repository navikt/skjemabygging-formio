import type { Request, Response } from 'express';
import type { EndpointId } from './endpoints';
import type { DefaultContext, Endpoint } from './endpoints/endpoint';
import type { EndpointMock, MockResponse, ServerState } from './types';

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const hasResponse = ({ status, json, text }: MockResponse) =>
  status !== undefined || json !== undefined || text !== undefined;

const recordRequest = (id: EndpointId, req: Request, state: ServerState) => {
  const file = (req as Request & { file?: Express.Multer.File }).file;
  const body = file ? { filename: file.originalname, mimetype: file.mimetype, size: file.size } : req.body;
  state.requests.push({
    endpoint: id,
    method: req.method,
    path: req.path,
    query: req.query as Record<string, unknown>,
    headers: req.headers,
    body,
  });
};

const sendMockResponse = async (mock: MockResponse, res: Response, sendDefault: () => Promise<void>) => {
  if (mock.delayMs) await wait(mock.delayMs);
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

/** Picks the response: an active endpoint override first, then the endpoint default. */
const findMock = (id: EndpointId, { state }: DefaultContext): { mock?: EndpointMock; source: string } => {
  const override = state.overrides.get(id);
  if (!override) return { source: 'default' };
  if (override.kind === 'variant') return { mock: override.variant.mock, source: `variant ${override.variant.id}` };
  return { mock: override.response, source: 'override' };
};

const respond = async (id: EndpointId, endpoint: Endpoint, req: Request, res: Response, context: DefaultContext) => {
  recordRequest(id, req, context.state);
  const sendDefault = async () => endpoint.respond(req, res, context);
  const { mock, source } = findMock(id, context);
  res.locals.mockSource = source;
  if (!mock) await sendDefault();
  else if (typeof mock === 'function') await mock(req, res, { ...context, sendDefault });
  else await sendMockResponse(mock, res, sendDefault);
};

export { respond };
