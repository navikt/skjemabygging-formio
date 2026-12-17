import correlator from 'express-correlation-id';
import { createEntraIdM2mHandler, createEntraIdOboHandler } from './entraIdHandler';
import errorHandler from './error/errorHandler';
import paramValidation from './error/paramValidation';
import { jsonParseErrorHandler } from './jsonParseErrorHandler';
import { createNologinTokenHandler, getNologinContext } from './nologinTokenHandler';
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
export type { CreateNologinTokenHandlerOptions, NologinContext } from './nologinTokenHandler';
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
  createNologinTokenHandler,
  createTokenxHandler,
  errorHandler,
  getEntraIdToken,
  getIdportenUser,
  getNologinContext,
  getTokenxToken,
  jsonParseErrorHandler,
  paramValidation,
  rateLimiter,
};
