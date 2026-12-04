import type { Request, RequestHandler, Response } from 'express';
import type { Catalogue, ServerState } from '../types';

type DefaultContext = { catalogue: Catalogue; state: ServerState };

type Endpoint = {
  method: 'get' | 'post' | 'put' | 'delete';
  path: string | string[];
  middleware?: RequestHandler[];
  /** The response when no scenario or override sets one. */
  respond: (req: Request, res: Response, context: DefaultContext) => void | Promise<void>;
};

type Respond = Endpoint['respond'];

/** Each group uses `satisfies EndpointGroup`, so endpoints/index.ts can derive the endpoint ids from the keys. */
type EndpointGroup = Record<string, Endpoint>;

const sendJson = (res: Response, body: unknown, status = 200) => {
  res.status(status).json(body);
};

const json =
  (body: unknown, status = 200): Respond =>
  (_req, res) =>
    sendJson(res, body, status);

const noContent: Respond = (_req, res) => {
  res.status(204).end();
};

const formDefinitions = (catalogue: Catalogue) => [...catalogue.forms.values()].map(({ form }) => form);

const notFound = (res: Response, message: string) => sendJson(res, { message, errorCode: 'resourceNotFound' }, 404);

export { formDefinitions, json, noContent, notFound, sendJson };
export type { DefaultContext, Endpoint, EndpointGroup, Respond };
