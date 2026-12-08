import { HttpResponseError, getErrorCodeFromStatus } from '@navikt/skjemadigitalisering-shared-domain';
import { logger } from '../logger/logger';
import { fetchWithOptionalSocketRetry } from './socketRetry';

interface HttpResponseOptions {
  redirect?: RequestRedirect;
  responseType?: 'metadata' | 'stream';
  signal?: AbortSignal;
  suppressTransportLogs?: boolean;
}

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

class HttpRequestError extends Error {
  public readonly dependency: string | undefined;

  constructor(cause: unknown, dependency?: string) {
    super(cause instanceof Error ? cause.message : 'Http request failed', { cause });
    this.name = 'HttpRequestError';
    this.dependency = dependency;
    if (cause instanceof Error && cause.stack) {
      this.stack = cause.stack;
    }
  }

  toJSON() {
    return {
      name: this.name,
      message: this.message,
      stack: this.stack,
    };
  }
}

const isResponseType = (response: Response, mimeType: string) => {
  return response.headers.get('Content-Type')?.includes(mimeType);
};

const stringToBase64 = (str: any) => {
  return Buffer.from(str).toString('base64');
};

const getHeaders = (response: Response) =>
  Object.fromEntries(Array.from(response.headers.entries()).map(([key, value]) => [key.toLowerCase(), value]));

const isManualRedirectResponse = (response: Response, options?: HttpResponseOptions) =>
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
  options?: HttpResponseOptions,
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
    responseUrl.hostname,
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

const executeRequest = async <T>(
  url: string,
  init: RequestInit,
  options?: HttpResponseOptions,
  retryOnSocketError = false,
): Promise<T | HttpMetadataResponse<T> | HttpStreamResponse> => {
  let response: Response;
  try {
    response = await fetchWithOptionalSocketRetry(url, init, retryOnSocketError);
  } catch (error) {
    throw new HttpRequestError(error, URL.parse(url)?.hostname);
  }

  return await handleResponse<T>(response, url, options);
};

export { HttpRequestError, executeRequest };
export type { HttpMetadataResponse, HttpResponseOptions, HttpStreamResponse };
