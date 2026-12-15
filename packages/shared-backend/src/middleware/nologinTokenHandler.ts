import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { NologinTokenService } from '../services/nologin';

const NOLOGIN_CONTEXT_KEY = 'nologinContext';

interface NologinContext {
  innsendingsId: string;
}

interface CreateNologinTokenHandlerOptions {
  nologinTokenService: NologinTokenService;
}

const createNologinTokenHandler =
  ({ nologinTokenService }: CreateNologinTokenHandlerOptions): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      const token = req.header('NologinToken');
      if (!token) {
        res.sendStatus(403);
        return;
      }

      const payload = nologinTokenService.verifyToken(token);
      const now = Math.floor(Date.now() / 1000);
      if (!payload || !payload.exp || payload.exp < now) {
        res.sendStatus(401);
        return;
      }

      const context: NologinContext = { innsendingsId: payload.innsendingsId };
      res.locals[NOLOGIN_CONTEXT_KEY] = context;
      next();
    } catch (err) {
      next(err);
    }
  };

const getNologinContext = (res: Response): NologinContext | undefined =>
  res.locals[NOLOGIN_CONTEXT_KEY] as NologinContext | undefined;

export { createNologinTokenHandler, getNologinContext };
export type { CreateNologinTokenHandlerOptions, NologinContext };
