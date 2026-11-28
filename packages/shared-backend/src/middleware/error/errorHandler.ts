import {
  ErrorCode,
  ErrorResponse,
  getStatusFromErrorCode,
  HttpResponseError,
  TEXTS,
} from '@navikt/skjemadigitalisering-shared-domain';
import { NextFunction, Request, Response } from 'express';
import correlator from 'express-correlation-id';
import { HttpRequestError } from '../../shared/http/http';
import { logger } from '../../shared/logger/logger';

type DependencyErrorType = 'TIMEOUT' | 'ERROR_RESPONSE' | 'NETWORK_ERROR';

interface DependencyLogFields {
  dependency?: string;
  errorType?: DependencyErrorType;
  causeCode?: string;
}

const MAX_CAUSE_DEPTH = 10;

const TIMEOUT_CODES = new Set([
  'ETIMEDOUT',
  'ESOCKETTIMEDOUT',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_BODY_TIMEOUT',
  'ERR_JWKS_TIMEOUT',
]);

const TIMEOUT_NAMES = new Set(['TimeoutError', 'JWKSTimeout']);

const NETWORK_CODES = new Set([
  'EAI_AGAIN',
  'ENOTFOUND',
  'ECONNREFUSED',
  'ECONNRESET',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EPIPE',
  'UND_ERR_SOCKET',
  'UND_ERR_CONNECT',
  'UND_ERR_CLOSED',
  'UND_ERR_DESTROYED',
]);

const collectErrorChain = (error: unknown): object[] => {
  const chain: object[] = [];
  const visited = new Set<object>();
  let current: unknown = error;

  while (current && typeof current === 'object' && !visited.has(current) && chain.length < MAX_CAUSE_DEPTH) {
    visited.add(current);
    chain.push(current);

    if ('cause' in current && current.cause !== undefined) {
      current = current.cause;
    } else if (current instanceof AggregateError && current.errors.length > 0) {
      current = current.errors[0];
    } else {
      break;
    }
  }

  return chain;
};

const getStringProp = (node: object, key: string): string | undefined => {
  const value = (node as Record<string, unknown>)[key];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
};

const getHostnameFromUrl = (url: string | undefined): string | undefined => {
  if (!url) {
    return undefined;
  }

  try {
    return new URL(url).hostname || undefined;
  } catch {
    return undefined;
  }
};

const isLegacyHttpError = (node: object): boolean => {
  const httpStatus = (node as Record<string, unknown>).http_status;
  return typeof httpStatus === 'number' || Boolean(getStringProp(node, 'http_url'));
};

const getDependency = (chain: object[]): string | undefined => {
  for (const node of chain) {
    if ((node instanceof HttpResponseError || node instanceof HttpRequestError) && node.dependency) {
      return node.dependency;
    }
  }

  for (const node of chain) {
    const hostname = getHostnameFromUrl(getStringProp(node, 'http_url'));
    if (hostname) {
      return hostname;
    }
  }

  for (const node of chain) {
    const code = getStringProp(node, 'code');
    if (code && (NETWORK_CODES.has(code) || TIMEOUT_CODES.has(code))) {
      const hostname = getStringProp(node, 'hostname');
      if (hostname) {
        return hostname;
      }
    }
  }

  return undefined;
};

const getDependencyLogFields = (error: unknown): DependencyLogFields => {
  const chain = collectErrorChain(error);
  if (chain.length === 0) {
    return {};
  }

  const dependency = getDependency(chain);

  const timeoutCode = chain.map((node) => getStringProp(node, 'code')).find((code) => code && TIMEOUT_CODES.has(code));
  const timeoutName = chain.map((node) => getStringProp(node, 'name')).find((name) => name && TIMEOUT_NAMES.has(name));
  if (timeoutCode || timeoutName) {
    return {
      ...(dependency ? { dependency } : {}),
      errorType: 'TIMEOUT',
      causeCode: timeoutCode ?? timeoutName,
    };
  }

  if (chain.some((node) => node instanceof HttpResponseError || isLegacyHttpError(node))) {
    return {
      ...(dependency ? { dependency } : {}),
      errorType: 'ERROR_RESPONSE',
    };
  }

  if (chain.some((node) => getStringProp(node, 'name') === 'AbortError')) {
    return {};
  }

  const networkCode = chain.map((node) => getStringProp(node, 'code')).find((code) => code && NETWORK_CODES.has(code));
  const isNetworkError =
    Boolean(networkCode) ||
    chain.some(
      (node) => (node instanceof TypeError && node.message === 'fetch failed') || node instanceof HttpRequestError,
    );
  if (isNetworkError) {
    const causeCode = networkCode ?? chain.map((node) => getStringProp(node, 'code')).find(Boolean);
    return {
      ...(dependency ? { dependency } : {}),
      errorType: 'NETWORK_ERROR',
      ...(causeCode ? { causeCode } : {}),
    };
  }

  return {};
};

const createErrorResponse = (error: any): ErrorResponse => {
  return {
    message: error.message ?? 'Internal Server Error',
    errorCode: error.errorCode ?? 'ERROR',
    correlationId: error.correlationId ?? correlator.getId(),
    userMessage: error.userMessage ?? TEXTS.statiske.error.serverErrorTitle,
  };
};

const getHttpStatusFromErrorCode = (errorCode: ErrorCode): number =>
  errorCode === 'FILE_TOO_MANY_PAGES' ? 400 : getStatusFromErrorCode(errorCode);

const errorHandler = (error: any, _req: Request, res: Response, _next: NextFunction) => {
  const errorResponse = createErrorResponse(error);
  const dependencyLogFields = getDependencyLogFields(error);

  if (errorResponse.errorCode === 'ERROR' || errorResponse.errorCode === 'INTERNAL_SERVER_ERROR') {
    logger.error({
      ...errorResponse,
      ...dependencyLogFields,
      stackTrace: error.stack,
    });
  } else {
    logger.warn({
      ...errorResponse,
      ...dependencyLogFields,
    });
  }

  res.locals = res.locals || {};
  res.locals.errorAlreadyLogged = true;

  if (errorResponse.correlationId) {
    res.header('x-correlation-id', errorResponse.correlationId);
  }

  res.contentType('application/json').status(getHttpStatusFromErrorCode(errorResponse.errorCode)).send(errorResponse);
};

export default errorHandler;
