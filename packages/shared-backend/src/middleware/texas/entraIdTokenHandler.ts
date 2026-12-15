import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import texasClient from '../../services/texas/texasClient';
import type { Logger } from '../../shared/logger/types';
import { getRequestLogContext } from '../requestLogContext';

const ENTRA_ID_TOKENS_KEY = 'entraIdTokens';

interface CreateEntraIdTokenHandlerOptions {
  tokenEndpoint: string;
  /** The target application, `api://<client id>/.default` */
  target: string;
  logger: Logger;
  /** Used instead of Texas in local development */
  devToken?: string;
  fetchImpl?: typeof fetch;
}

type EntraIdTokens = Record<string, string>;

/**
 * Creates middleware that gets a machine-to-machine Entra ID token for the target from Texas.
 * Read the token with getEntraIdToken(res, target).
 */
const createEntraIdTokenHandler = ({
  tokenEndpoint,
  target,
  logger,
  devToken,
  fetchImpl,
}: CreateEntraIdTokenHandlerOptions): RequestHandler => {
  if (!tokenEndpoint && !devToken) {
    throw new ResponseError('INTERNAL_SERVER_ERROR', 'Missing Entra ID token endpoint configuration');
  }

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const accessToken =
        devToken ||
        (await texasClient.token({ endpoint: tokenEndpoint, fetchImpl, identityProvider: 'entra_id', target }));

      const existingTokens = res.locals[ENTRA_ID_TOKENS_KEY] as EntraIdTokens | undefined;
      res.locals[ENTRA_ID_TOKENS_KEY] = { ...existingTokens, [target]: accessToken };
      next();
    } catch (error) {
      logger.warn('Entra ID token request failed', {
        ...getRequestLogContext(req),
        target,
        message: error instanceof Error ? error.message : 'Unknown error',
      });
      next(new ResponseError('SERVICE_UNAVAILABLE', 'Unable to get Entra ID token'));
    }
  };
};

const getEntraIdToken = (res: Response, target: string): string => {
  const token = (res.locals[ENTRA_ID_TOKENS_KEY] as EntraIdTokens | undefined)?.[target];
  if (!token) {
    throw new ResponseError(
      'INTERNAL_SERVER_ERROR',
      `Entra ID token middleware must run before reading token for ${target}`,
    );
  }
  return token;
};

export { createEntraIdTokenHandler, getEntraIdToken };
export type { CreateEntraIdTokenHandlerOptions };
