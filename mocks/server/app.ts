import express, { type NextFunction, type Request, type Response } from 'express';
import { resolve } from 'node:path';
import { createAdminRouter } from './admin';
import { endpointIds, endpoints } from './endpoints';
import type { Endpoint } from './endpoints/endpoint';
import { respond } from './respond';
import type { Catalogue, ServerState } from './types';

const ADMIN_PATH = '/__admin';

const logRequests = (req: Request, res: Response, next: NextFunction) => {
  if (!req.path.startsWith(ADMIN_PATH)) {
    res.on('finish', () => {
      const source = res.locals.mockSource ? ` (${res.locals.mockSource})` : '';
      console.log(`${req.method} ${req.originalUrl} ${res.statusCode}${source}`);
    });
  }
  next();
};

/** One app per server process. The catalogue is fixed; the state changes through the admin routes. */
const createApp = ({ catalogue, state }: { catalogue: Catalogue; state: ServerState }) => {
  const app = express();
  app.use(logRequests);
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(ADMIN_PATH, createAdminRouter({ catalogue, state }));
  app.use('/send-inn-frontend', express.static(resolve(__dirname, '../mocks/data/send-inn-frontend'), { maxAge: 500 }));

  endpointIds.forEach((id) => {
    const endpoint: Endpoint = endpoints[id];
    app[endpoint.method](endpoint.path, ...(endpoint.middleware ?? []), (req: Request, res: Response) =>
      respond(id, endpoint, req, res, { catalogue, state }),
    );
  });

  app.use((req: Request, res: Response) => {
    console.error(`No mock for ${req.method} ${req.originalUrl}`);
    res.status(501).json({ message: `No mock for ${req.method} ${req.path}` });
  });

  app.use((error: Error, req: Request, res: Response, _next: NextFunction) => {
    console.error('%s %s failed:', req.method, req.originalUrl, error);
    res.status(500).json({ message: error.message });
  });

  return app;
};

export { ADMIN_PATH, createApp };
