import {
  ErrorCode,
  ErrorResponse,
  getStatusFromErrorCode,
  HttpResponseError,
  TEXTS,
} from '@navikt/skjemadigitalisering-shared-domain';
import { NextFunction, Request, Response } from 'express';
import correlator from 'express-correlation-id';
import { DEPENDENCY_SYMBOL } from '../../shared/http/http';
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

const parseHostname = (url: string): string | undefined => {
  try {
    return new URL(url).hostname || undefined;
  } catch {
    return undefined;
  }
};

const collectErrorChain = (root: unknown): Record<string, unknown>[] => {
  const nodes: Record<string, unknown>[] = [];
  const visited = new Set<unknown>();
  let current: unknown = root;

  while (nodes.length < MAX_CAUSE_DEPTH && typeof current === 'object' && current !== null && !visited.has(current)) {
    visited.add(current);
    const record = current as Record<string, unknown>;
    nodes.push(record);

    if (record.cause !== undefined) {
      current = record.cause;
    } else if (current instanceof AggregateError && current.errors.length > 0) {
      current = current.errors[0];
    } else {
      break;
    }
  }

  return nodes;
};

const getStringCode = (node: Record<string, unknown>): string | undefined =>
  typeof node.code === 'string' && node.code ? node.code : undefined;

const getNodeDependency = (node: Record<string, unknown>): string | undefined => {
  if (node instanceof HttpResponseError && node.dependency) {
    return node.dependency;
  }

  const symbolDependency = (node as Record<PropertyKey, unknown>)[DEPENDENCY_SYMBOL];
  if (typeof symbolDependency === 'string' && symbolDependency) {
    return symbolDependency;
  }

  if (typeof node.http_url === 'string' && node.http_url) {
    return parseHostname(node.http_url);
  }

  const code = getStringCode(node);
  if (
    code &&
    (NETWORK_CODES.has(code) || TIMEOUT_CODES.has(code)) &&
    typeof node.hostname === 'string' &&
    node.hostname
  ) {
    return node.hostname;
  }

  return undefined;
};

const isLegacyHttpError = (node: Record<string, unknown>): boolean =>
  typeof node.http_status === 'number' || (typeof node.http_url === 'string' && node.http_url.trim().length > 0);

const buildDependencyLogFields = (
  errorType: DependencyErrorType,
  dependency?: string,
  causeCode?: string,
): DependencyLogFields => ({
  ...(dependency && { dependency }),
  errorType,
  ...(causeCode && { causeCode }),
});

const getDependencyLogFields = (error: unknown): DependencyLogFields => {
  const nodes = collectErrorChain(error);
  if (nodes.length === 0) {
    return {};
  }

  let dependency: string | undefined;
  for (const node of nodes) {
    dependency = getNodeDependency(node);
    if (dependency) {
      break;
    }
  }

  const timeoutCodeNode = nodes.find((node) => {
    const code = getStringCode(node);
    return code !== undefined && TIMEOUT_CODES.has(code);
  });
  if (timeoutCodeNode) {
    return buildDependencyLogFields('TIMEOUT', dependency, getStringCode(timeoutCodeNode));
  }

  const timeoutNameNode = nodes.find((node) => typeof node.name === 'string' && TIMEOUT_NAMES.has(node.name));
  if (timeoutNameNode) {
    return buildDependencyLogFields('TIMEOUT', dependency, timeoutNameNode.name as string);
  }

  if (nodes.some((node) => node instanceof HttpResponseError || isLegacyHttpError(node))) {
    return buildDependencyLogFields('ERROR_RESPONSE', dependency);
  }

  if (nodes.some((node) => node.name === 'AbortError')) {
    return {};
  }

  const networkCodeNode = nodes.find((node) => {
    const code = getStringCode(node);
    return code !== undefined && NETWORK_CODES.has(code);
  });
  if (networkCodeNode) {
    return buildDependencyLogFields('NETWORK_ERROR', dependency, getStringCode(networkCodeNode));
  }

  const hasFetchOrTaggedFailure = nodes.some(
    (node) => (node instanceof TypeError && node.message === 'fetch failed') || DEPENDENCY_SYMBOL in node,
  );
  if (hasFetchOrTaggedFailure) {
    const fallbackCode = nodes.map(getStringCode).find((code) => code !== undefined);
    return buildDependencyLogFields('NETWORK_ERROR', dependency, fallbackCode);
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
