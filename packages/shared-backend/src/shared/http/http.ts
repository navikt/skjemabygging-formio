import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import crypto from 'crypto';
import correlator from 'express-correlation-id';
import { logger } from '../logger/logger';
import type { HttpMetadataResponse, HttpResponseOptions, HttpStreamResponse } from './executeRequest';
import { executeRequest } from './executeRequest';

type MimeType =
  | 'application/json'
  | 'application/pdf'
  | 'application/octet-stream'
  | 'text/plain'
  | 'text/html'
  | 'multipart/form-data';

interface HttpOptions extends HttpResponseOptions {
  contentType?: MimeType;
  accept?: MimeType;
  accessToken?: string;
  formRevisionId?: number;
  headers?: Record<string, string>;
}

interface PutHttpOptions extends HttpOptions {
  retryOnSocketError?: boolean;
}

function get(url: string, options: HttpOptions & { responseType: 'stream' }): Promise<HttpStreamResponse>;
function get<T>(url: string, options: HttpOptions & { responseType: 'metadata' }): Promise<HttpMetadataResponse<T>>;
function get<T>(url: string, options?: HttpOptions): Promise<T>;
async function get<T>(url: string, options?: HttpOptions): Promise<T | HttpMetadataResponse<T> | HttpStreamResponse> {
  if (!options?.suppressTransportLogs) logger.debug(`GET request to ${url}`);
  return await executeRequest<T>(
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

const defaultOptions = (options?: HttpOptions): HttpOptions => ({
  contentType: 'application/json',
  ...options,
});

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
export { isAuthenticationError };
export type { HttpMetadataResponse, HttpStreamResponse };
