import correlator from 'express-correlation-id';
import { createEntraIdM2mHandler, createEntraIdOboHandler } from './entraIdHandler';
import errorHandler from './error/errorHandler';
import paramValidation from './error/paramValidation';
import { jsonParseErrorHandler } from './jsonParseErrorHandler';
import { rateLimiter } from './rateLimiter';
import {
  createEntraIdTokenHandler,
  createIdportenAuth,
  createTokenxHandler,
  getEntraIdToken,
  getIdportenUser,
  getTokenxToken,
} from './texas';

export type { CreateEntraIdHandlerOptions, EntraIdHandlerLogger } from './entraIdHandler';
export type {
  CreateEntraIdTokenHandlerOptions,
  CreateIdportenAuthOptions,
  CreateTokenxHandlerOptions,
  IdportenAuth,
  IdportenUser,
} from './texas';
export {
  correlator,
  createEntraIdM2mHandler,
  createEntraIdOboHandler,
  createEntraIdTokenHandler,
  createIdportenAuth,
  createTokenxHandler,
  errorHandler,
  getEntraIdToken,
  getIdportenUser,
  getTokenxToken,
  jsonParseErrorHandler,
  paramValidation,
  rateLimiter,
};
