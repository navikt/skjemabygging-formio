import { logger } from '../logger/logger';

const RETRYABLE_SOCKET_ERROR_CODES = new Set(['UND_ERR_SOCKET', 'ECONNRESET']);

const parseUrlForLog = (url: string): URL | undefined => {
  try {
    return new URL(url);
  } catch {
    return undefined;
  }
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

export { fetchWithOptionalSocketRetry };
