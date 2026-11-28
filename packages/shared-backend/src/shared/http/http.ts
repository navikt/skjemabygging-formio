import { HttpResponseError, ResponseError, getErrorCodeFromStatus } from '@navikt/skjemadigitalisering-shared-domain';
import crypto from 'crypto';
import correlator from 'express-correlation-id';
import { logger } from '../logger/logger';

type MimeType =
  | 'application/json'
  | 'application/pdf'
  | 'application/octet-stream'
  | 'text/plain'
  | 'text/html'
  | 'multipart/form-data';

interface HttpOptions {
  contentType?: MimeType;
  accept?: MimeType;
  accessToken?: string;
  formRevisionId?: number;
  headers?: Record<string, string>;
  redirect?: RequestRedirect;
  responseType?: 'metadata' | 'stream';
  signal?: AbortSignal;
  suppressTransportLogs?: boolean;
}

interface PutHttpOptions extends HttpOptions {
  retryOnSocketError?: boolean;
}

const RETRYABLE_SOCKET_ERROR_CODES = new Set(['UND_ERR_SOCKET', 'ECONNRESET']);
const DEPENDENCY_SYMBOL = Symbol('http.dependency');

const parseUrlForLog = (url: string): URL | undefined => {
  try {
    return new URL(url);
  } catch {
    return undefined;
  }
};

const attachDependency = (error: unknown, url: string) => {
  const hostname = parseUrlForLog(url)?.hostname;
  if (
    !hostname ||
    typeof error !== 'object' ||
    error === null ||
    !Object.isExtensible(error) ||
    DEPENDENCY_SYMBOL in error
  ) {
    return;
  }

  Object.defineProperty(error, DEPENDENCY_SYMBOL, {
    value: hostname,
    enumerable: false,
    configurable: true,
  });
};

const getRetryableSocketErrorCode = (error: unknown): string | undefined => {
  if (!(error instanceof TypeError)) {
    return undefined;
  }

  const { cause } = error;
  if (typeof cause !== 'object' || cause === null || !('code' in cause)) {
    return undefined;
  }

  const { code } = cause as { code?: unknown };
  return typeof code === 'string' && RETRYABLE_SOCKET_ERROR_CODES.has(code) ? code : undefined;
};

const fetchWithOptionalSocketRetry = async (
  url: string,
  init: RequestInit,
  retryOnSocketError: boolean,
): Promise<Response> => {
  try {
    return await fetch(url, init);
  } catch (error) {
    const socketErrorCode =
      retryOnSocketError && !init.signal?.aborted ? getRetryableSocketErrorCode(error) : undefined;
    if (!socketErrorCode) {
      throw error;
    }

    const parsedUrl = parseUrlForLog(url);
    logger.warn('Retrying http request after socket error', {
      method: init.method,
      service: parsedUrl?.hostname,
      endpoint: parsedUrl?.pathname,
      error_code: socketErrorCode,
    });

    return await fetchWithOptionalSocketRetry(url, init, false);
  }
};

type HttpMetadataResponse<T> = {
  status: number;
  headers: Record<string, string>;
  body?: T;
};

type HttpStreamResponse = {
  status: number;
  headers: Record<string, string>;
  body: ReadableStream<Uint8Array>;
};

const executeRequest = async <T>(
  url: string,
  init: RequestInit,
  options: HttpOptions | undefined,
  retryOnSocketError: boolean,
): Promise<T | HttpMetadataResponse<T> | HttpStreamResponse> => {
  let response: Response;
  try {
    response = await fetchWithOptionalSocketRetry(url, init, retryOnSocketError);
  } catch (error) {
    attachDependency(error, url);
    throw error;
  }

  try {
    return await handleResponse<T>(response, url, options);
  } catch (error) {
    if (options?.signal?.aborted && !(error instanceof HttpResponseError)) {
      attachDependency(error, response.url || url);
    }
    throw error;
  }
};

function get(url: string, options: HttpOptions & { responseType: 'stream' }): Promise<HttpStreamResponse>;
function get<T>(url: string, options: HttpOptions & { responseType: 'metadata' }): Promise<HttpMetadataResponse<T>>;
function get<T>(url: string, options?: HttpOptions): Promise<T>;
async function get<T>(url: string, options?: HttpOptions): Promise<T | HttpMetadataResponse<T> | HttpStreamResponse> {
  if (!options?.suppressTransportLogs) logger.debug(`GET request to ${url}`);
  return executeRequest<T>(
    url,
    {
      method: 'GET',
      headers: createHeaders(defaultOptions(options)),
      redirect: options?.redirect,
      signal: options?.signal,
    },
    options,
    true,
  );
}

function post<T>(
  url: string,
  body: object | undefined,
  options: HttpOptions & { responseType: 'metadata' },
): Promise<HttpMetadataResponse<T>>;
function post<T>(url: string, body?: object, options?: HttpOptions): Promise<T>;
async function post<T>(url: string, body?: object, options?: HttpOptions): Promise<T | HttpMetadataResponse<T>> {
  if (!options?.suppressTransportLogs) logger.debug(`POST request to ${url}`);
  const resolvedOptions = defaultOptions(options);
  return (await executeRequest<T>(
    url,
    {
      method: 'POST',
      headers: createHeaders(resolvedOptions),
      body: createBody(body, resolvedOptions),
      redirect: options?.redirect,
      signal: options?.signal,
    },
    options,
    false,
  )) as T | HttpMetadataResponse<T>;
}

function put<T>(
  url: string,
  body: object | undefined,
  options: PutHttpOptions & { responseType: 'metadata' },
): Promise<HttpMetadataResponse<T>>;
function put<T>(url: string, body?: object, options?: PutHttpOptions): Promise<T>;
async function put<T>(url: string, body?: object, options?: PutHttpOptions): Promise<T | HttpMetadataResponse<T>> {
  if (!options?.suppressTransportLogs) logger.debug(`PUT request to ${url}`);
  const resolvedOptions = defaultOptions(options);
  return (await executeRequest<T>(
    url,
    {
      method: 'PUT',
      headers: createHeaders(resolvedOptions),
      body: createBody(body, resolvedOptions),
      redirect: options?.redirect,
      signal: options?.signal,
    },
    options,
    options?.retryOnSocketError === true,
  )) as T | HttpMetadataResponse<T>;
}

function httpDelete<T>(
  url: string,
  body: object | undefined,
  options: HttpOptions & { responseType: 'metadata' },
): Promise<HttpMetadataResponse<T>>;
function httpDelete<T>(url: string, body?: object, options?: HttpOptions): Promise<T>;
async function httpDelete<T>(url: string, body?: object, options?: HttpOptions): Promise<T | HttpMetadataResponse<T>> {
  if (!options?.suppressTransportLogs) logger.debug(`DELETE request to ${url}`);
  const resolvedOptions = defaultOptions(options);
  return (await executeRequest<T>(
    url,
    {
      method: 'DELETE',
      headers: createHeaders(resolvedOptions),
      body: createBody(body, resolvedOptions),
      redirect: options?.redirect,
      signal: options?.signal,
    },
    options,
    false,
  )) as T | HttpMetadataResponse<T>;
}

function postMultipart<T>(
  url: string,
  body: FormData,
  options: HttpOptions & { responseType: 'metadata' },
): Promise<HttpMetadataResponse<T>>;
function postMultipart<T>(url: string, body: FormData, options?: HttpOptions): Promise<T>;
async function postMultipart<T>(
  url: string,
  body: FormData,
  options?: HttpOptions,
): Promise<T | HttpMetadataResponse<T>> {
  if (!options?.suppressTransportLogs) logger.debug(`POST multipart request to ${url}`);
  const multipartOptions = defaultOptions(options);
  const { contentType: _contentType, ...optionsWithoutContentType } = multipartOptions;
  return (await executeRequest<T>(
    url,
    {
      method: 'POST',
      headers: createHeaders(optionsWithoutContentType),
      body,
      redirect: options?.redirect,
      signal: options?.signal,
    },
    options,
    false,
  )) as T | HttpMetadataResponse<T>;
}

const createHeaders = (options?: HttpOptions): HeadersInit => {
  const { accessToken, contentType, accept, formRevisionId, headers } = options ?? {};

  return {
    'x-correlation-id': correlator.getId() ?? crypto.randomUUID(),
    ...(contentType && { 'Content-Type': contentType.toString() }),
    ...(accept && { Accept: accept.toString() }),
    ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    ...(formRevisionId && { 'Formsapi-Entity-Revision': `${formRevisionId}` }),
    ...(headers && headers),
  };
};

const createBody = (body?: any, options?: HttpOptions): BodyInit | undefined => {
  if (body && typeof body === 'object' && options?.contentType === 'application/json') {
    return JSON.stringify(body);
  }

  return body;
};

const isResponseType = (response: Response, mimeType: MimeType) => {
  return response.headers.get('Content-Type')?.includes(mimeType);
};

const stringToBase64 = (str: any) => {
  return Buffer.from(str).toString('base64');
};

const defaultOptions = (options?: HttpOptions): HttpOptions => ({
  contentType: 'application/json',
  ...options,
});

const getHeaders = (response: Response) =>
  Object.fromEntries(Array.from(response.headers.entries()).map(([key, value]) => [key.toLowerCase(), value]));

const isManualRedirectResponse = (response: Response, options?: HttpOptions) =>
  options?.redirect === 'manual' && response.status >= 300 && response.status < 400;

const handleBody = async (response: Response, signal?: AbortSignal) => {
  try {
    // TODO fjern når riktig header på merge kallet
    if (response.ok && response.url.includes('merge')) {
      return stringToBase64(await response.arrayBuffer());
    }

    if (isResponseType(response, 'application/json')) {
      return await response.json();
    } else if (isResponseType(response, 'text/plain') || isResponseType(response, 'text/html')) {
      return response.text();
    } else if (isResponseType(response, 'application/octet-stream') || isResponseType(response, 'application/pdf')) {
      return stringToBase64(await response.arrayBuffer());
    } else {
      return response;
    }
  } catch (_) {
    // This catch helps to handle UND_ERR_SOCKET errors that we can ignore.
    // An aborted request, for example a timeout, must still reject.
    signal?.throwIfAborted();
  }
};

const handleResponse = async <T>(
  response: Response,
  requestUrl: string,
  options?: HttpOptions,
): Promise<T | HttpMetadataResponse<T> | HttpStreamResponse> => {
  if (options?.responseType === 'stream' && response.ok) {
    return {
      status: response.status,
      headers: getHeaders(response),
      body: response.body as ReadableStream<Uint8Array>,
    };
  }

  if (response.ok || isManualRedirectResponse(response, options)) {
    if (options?.responseType === 'metadata' || isManualRedirectResponse(response, options)) {
      return {
        status: response.status,
        headers: getHeaders(response),
        body: response.ok ? await handleBody(response, options?.signal) : undefined,
      };
    }

    return await handleBody(response, options?.signal);
  }

  const errorBody = await handleBody(response, options?.signal);
  const responseUrl = new URL(response.url || requestUrl);
  const message = typeof errorBody === 'string' ? errorBody : (errorBody?.message ?? response.statusText);
  const correlationId =
    typeof errorBody === 'string'
      ? (response.headers.get('x-correlation-id') ?? undefined)
      : (errorBody?.correlationId ??
        errorBody?.correlation_id ??
        response.headers.get('x-correlation-id') ??
        undefined);
  const error = new HttpResponseError(
    getErrorCodeFromStatus(response.status),
    message,
    correlationId,
    errorBody,
    undefined,
    responseUrl.hostname || undefined,
  );
  const upstreamErrorCode = errorBody?.errorCode;

  if (!options?.suppressTransportLogs)
    logger.warn('Http request failed', {
      service: responseUrl.hostname,
      endpoint: responseUrl.pathname,
      upstream_status: response.status,
      error_code: error.errorCode,
      upstream_error_code: typeof upstreamErrorCode === 'string' ? upstreamErrorCode : undefined,
      upstream_correlation_id: correlationId,
    });

  throw error;
};
const isAuthenticationError = (error: unknown): error is ResponseError =>
  error instanceof ResponseError &&
  (error.errorCode === 'UNAUTHORIZED' || error.errorCode === 'FORBIDDEN' || error.errorCode === 'LOGIN_TIMEOUT');

const http = {
  get,
  post,
  postMultipart,
  put,
  delete: httpDelete,
};

export default http;
export { DEPENDENCY_SYMBOL, isAuthenticationError };
export type { HttpMetadataResponse, HttpStreamResponse };
