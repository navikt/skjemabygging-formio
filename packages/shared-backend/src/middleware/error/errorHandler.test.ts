import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import type { Request, Response } from 'express';
import { createApplicationService } from '../../services/application/applicationService';
import { createMergeFileService } from '../../services/merge-file/mergeFileService';
import http from '../../shared/http/http';
import { logger } from '../../shared/logger/logger';
import errorHandler from './errorHandler';

const createResponse = () => {
  const res = { locals: {} } as Response;
  res.header = vi.fn().mockReturnValue(res);
  res.contentType = vi.fn().mockReturnValue(res);
  res.status = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res;
};

describe('errorHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['error', new ResponseError('INTERNAL_SERVER_ERROR', 'Failed', 'corr-1'), 500],
    ['warn', new ResponseError('BAD_REQUEST', 'Bad request', 'corr-1'), 400],
    ['warn', new ResponseError('SERVICE_UNAVAILABLE', 'Unavailable', 'corr-1'), 503],
  ] as const)('logs at %s level and marks the response as already logged', (level, error, status) => {
    const logSpy = vi.spyOn(logger, level).mockImplementation(() => logger);
    const otherLevel = level === 'error' ? 'warn' : 'error';
    const otherLogSpy = vi.spyOn(logger, otherLevel).mockImplementation(() => logger);
    const res = createResponse();

    errorHandler(error, {} as Request, res, vi.fn());

    expect(logSpy).toHaveBeenCalledOnce();
    expect(otherLogSpy).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.locals.errorAlreadyLogged).toBe(true);
  });

  it('logs dependency metadata after exhausted http.get socket retries without changing client response', async () => {
    const firstError = new TypeError('fetch failed', {
      cause: Object.assign(new Error('first socket closed'), { code: 'UND_ERR_SOCKET' }),
    });
    const secondError = new TypeError('fetch failed', {
      cause: Object.assign(new Error('second socket closed'), { code: 'UND_ERR_SOCKET' }),
    });
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(firstError).mockRejectedValueOnce(secondError);
    vi.spyOn(logger, 'warn').mockImplementation(() => logger);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    const caughtError = await http.get('https://kodeverk.test/api/currencies').catch((error: unknown) => error);
    errorHandler(caughtError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        errorCode: 'ERROR',
        dependency: 'kodeverk.test',
        errorType: 'NETWORK_ERROR',
        causeCode: 'UND_ERR_SOCKET',
      }),
    );
    const sentBody = vi.mocked(res.send).mock.calls[0][0];
    expect(sentBody).not.toHaveProperty('dependency');
    expect(sentBody).not.toHaveProperty('errorType');
    expect(sentBody).not.toHaveProperty('causeCode');
  });

  it('does not classify a rejected request with an invalid URL as a dependency error', async () => {
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const caughtError = await http.get('invalid-url').catch((error: unknown) => error);

    expect(caughtError).toHaveProperty('name', 'HttpRequestError');
    errorHandler(caughtError, {} as Request, createResponse(), vi.fn());

    expect(errorSpy).toHaveBeenCalledOnce();
    const [loggedError] = errorSpy.mock.calls[0];
    expect(loggedError).not.toHaveProperty('errorType');
    expect(loggedError).not.toHaveProperty('dependency');
    expect(loggedError).not.toHaveProperty('causeCode');
  });

  it('logs TIMEOUT with dependency when applicationService.updateApplication hits a connect timeout', async () => {
    const connectTimeoutError = new TypeError('fetch failed', {
      cause: Object.assign(new Error('Connect Timeout Error'), { code: 'UND_ERR_CONNECT_TIMEOUT' }),
    });
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(connectTimeoutError);
    vi.spyOn(logger, 'info').mockImplementation(() => logger);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const service = createApplicationService({ baseUrl: 'https://send-inn.test' });
    const res = createResponse();

    const caughtError = await service
      .updateApplication({
        accessToken: 'token',
        innsendingsId: '12345678-1234-1234-1234-12345678abcd',
        body: { formPath: 'nav123' },
      })
      .catch((error: unknown) => error);
    errorHandler(caughtError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        errorCode: 'INTERNAL_SERVER_ERROR',
        message: 'Draft request failed',
        dependency: 'send-inn.test',
        errorType: 'TIMEOUT',
        causeCode: 'UND_ERR_CONNECT_TIMEOUT',
      }),
    );
  });

  it('logs TIMEOUT for AbortSignal TimeoutError both through http.get and standalone', async () => {
    const timeoutError = new DOMException('The operation was aborted due to timeout', 'TimeoutError');
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(timeoutError);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);

    const wrappedTimeout = await http.get('https://forms-api.test/forms').catch((error: unknown) => error);
    errorHandler(wrappedTimeout, {} as Request, createResponse(), vi.fn());

    expect(errorSpy).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        dependency: 'forms-api.test',
        errorType: 'TIMEOUT',
        causeCode: 'TimeoutError',
      }),
    );

    errorHandler(timeoutError, {} as Request, createResponse(), vi.fn());

    const standalonePayload = errorSpy.mock.calls[1][0];
    expect(standalonePayload).toMatchObject({
      errorType: 'TIMEOUT',
      causeCode: 'TimeoutError',
    });
    expect(standalonePayload).not.toHaveProperty('dependency');
  });

  it.each([
    [500, 'error', 'INTERNAL_SERVER_ERROR'],
    [503, 'warn', 'SERVICE_UNAVAILABLE'],
  ] as const)('logs ERROR_RESPONSE without causeCode for HTTP %i from http.get', async (status, level, errorCode) => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Upstream failure', correlationId: 'corr-upstream' }), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const logSpy = vi.spyOn(logger, level).mockImplementation(() => logger);

    const caughtError = await http
      .get('https://innsending-api.test/drafts/123', { suppressTransportLogs: true })
      .catch((error: unknown) => error);
    errorHandler(caughtError, {} as Request, createResponse(), vi.fn());

    const loggedPayload = logSpy.mock.calls[0][0];
    expect(loggedPayload).toMatchObject({
      errorCode,
      dependency: 'innsending-api.test',
      errorType: 'ERROR_RESPONSE',
    });
    expect(loggedPayload).not.toHaveProperty('causeCode');
  });

  it('classifies a PDF merge HTTP failure without retaining private upstream details', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'private-upstream-message', document: 'private-document' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'x-correlation-id': 'corr-merge' },
      }),
    );
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const service = createMergeFileService({ baseUrl: 'https://merge-pdf.test' });
    const res = createResponse();

    const caughtError = await service
      .mergeFiles({ accessToken: 'test-token', body: { title: 'Test', language: 'nb', files: [] } })
      .catch((error: unknown) => error);
    errorHandler(caughtError, {} as Request, res, vi.fn());

    const clientError = {
      errorCode: 'INTERNAL_SERVER_ERROR',
      message: 'PDF merge request failed',
      correlationId: 'corr-merge',
      userMessage: expect.any(String),
    };
    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({ ...clientError, dependency: 'merge-pdf.test', errorType: 'ERROR_RESPONSE' }),
    );
    expect(caughtError).toHaveProperty('cause.message', clientError.message);
    expect(caughtError).toHaveProperty('cause.body', undefined);
    expect(caughtError).not.toHaveProperty('cause.cause');
    expect(JSON.stringify(errorSpy.mock.calls)).not.toContain('private-');
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith(clientError);
  });

  it('extracts dependency from DNS EAI_AGAIN, AggregateError, and legacy http_url without http.ts', () => {
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);

    const dnsError = new TypeError('fetch failed', {
      cause: Object.assign(new Error('getaddrinfo EAI_AGAIN forms-api.team-soknad'), {
        code: 'EAI_AGAIN',
        hostname: 'forms-api.team-soknad',
      }),
    });
    errorHandler(dnsError, {} as Request, createResponse(), vi.fn());
    expect(errorSpy).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        dependency: 'forms-api.team-soknad',
        errorType: 'NETWORK_ERROR',
        causeCode: 'EAI_AGAIN',
      }),
    );

    const aggregateError = new TypeError('fetch failed', {
      cause: new AggregateError([Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' })]),
    });
    errorHandler(aggregateError, {} as Request, createResponse(), vi.fn());
    expect(errorSpy).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        errorType: 'NETWORK_ERROR',
        causeCode: 'ECONNREFUSED',
      }),
    );

    const legacyError = Object.assign(new Error('Legacy upstream error'), {
      http_url: 'https://legacy-service.test/v1/resource',
      http_status: 502,
    });
    const wrappedLegacyError = new ResponseError(
      'INTERNAL_SERVER_ERROR',
      'Det oppstod en feil',
      'corr-legacy',
      undefined,
      {
        cause: legacyError,
      },
    );
    errorHandler(wrappedLegacyError, {} as Request, createResponse(), vi.fn());
    const legacyPayload = errorSpy.mock.calls[2][0];
    expect(legacyPayload).toMatchObject({
      dependency: 'legacy-service.test',
      errorType: 'ERROR_RESPONSE',
    });
    expect(legacyPayload).not.toHaveProperty('causeCode');
  });

  it('logs TIMEOUT for JWKSTimeout without guessing dependency', () => {
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const jwksTimeout = Object.assign(new Error('request timed out'), {
      name: 'JWKSTimeout',
      code: 'ERR_JWKS_TIMEOUT',
    });

    errorHandler(jwksTimeout, {} as Request, createResponse(), vi.fn());

    const payload = errorSpy.mock.calls[0][0];
    expect(payload).toMatchObject({
      errorType: 'TIMEOUT',
      causeCode: 'ERR_JWKS_TIMEOUT',
    });
    expect(payload).not.toHaveProperty('dependency');
  });

  it('ignores caller AbortError both standalone and when wrapped by http.get', async () => {
    const abortError = new DOMException('The operation was aborted', 'AbortError');
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(abortError);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);

    errorHandler(abortError, {} as Request, createResponse(), vi.fn());
    const wrappedAbort = await http.get('https://kodeverk.test/api/currencies').catch((error: unknown) => error);
    errorHandler(wrappedAbort, {} as Request, createResponse(), vi.fn());

    for (const call of errorSpy.mock.calls) {
      expect(call[0]).not.toHaveProperty('dependency');
      expect(call[0]).not.toHaveProperty('errorType');
      expect(call[0]).not.toHaveProperty('causeCode');
    }
  });

  it('ignores internal errors, circular cause chains, and arbitrary hostname properties', () => {
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);

    const circularError = new Error('circular failure') as Error & { cause?: unknown };
    circularError.cause = circularError;
    errorHandler(circularError, {} as Request, createResponse(), vi.fn());

    const arbitraryHostnameError = Object.assign(new Error('internal failure'), {
      hostname: 'internal-host.local',
    });
    errorHandler(arbitraryHostnameError, {} as Request, createResponse(), vi.fn());

    for (const call of errorSpy.mock.calls) {
      expect(call[0]).not.toHaveProperty('dependency');
      expect(call[0]).not.toHaveProperty('errorType');
      expect(call[0]).not.toHaveProperty('causeCode');
    }
  });

  it('omits cause and upstream body when JSON.stringify serializes a wrapped upload ResponseError', async () => {
    const privateBody = { message: 'private-upstream-message', document: 'private-document' };
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(privateBody), {
        status: 500,
        headers: { 'Content-Type': 'application/json', 'x-correlation-id': 'corr-upload' },
      }),
    );
    vi.spyOn(logger, 'info').mockImplementation(() => logger);
    vi.spyOn(logger, 'warn').mockImplementation(() => logger);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const service = createApplicationService({ baseUrl: 'https://send-inn.test' });

    const originalToJsonDescriptor = Object.getOwnPropertyDescriptor(Error.prototype, 'toJSON');
    Object.defineProperty(Error.prototype, 'toJSON', {
      value: function (this: Error & Record<string, unknown>) {
        const alt: Record<string, unknown> = {};
        Object.getOwnPropertyNames(this).forEach((key) => {
          alt[key] = this[key];
        });
        return alt;
      },
      configurable: true,
      writable: true,
    });

    try {
      const caughtError = await service
        .uploadAttachment({
          accessToken: 'token',
          innsendingsId: '12345678-1234-1234-1234-12345678abcd',
          attachmentId: 'attachment-1',
          type: 'digital',
          fileBlob: new Blob(['file-content']),
          fileName: 'test.pdf',
        })
        .catch((error: unknown) => error);

      const serialized = JSON.stringify(caughtError);
      expect(serialized).not.toContain('cause');
      expect(serialized).not.toContain('dependency');
      expect(serialized).not.toContain('private-document');
      expect(serialized).not.toContain('"body"');

      vi.spyOn(global, 'fetch').mockRejectedValueOnce(
        new TypeError('fetch failed', { cause: new Error('private-cause-detail') }),
      );
      const requestError = await http.get('https://send-inn.test/resource').catch((error: unknown) => error);
      expect(JSON.stringify(requestError)).not.toContain('private-cause-detail');
      expect(JSON.stringify(requestError)).not.toContain('"cause"');

      errorHandler(caughtError, {} as Request, createResponse(), vi.fn());
      expect(errorSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          dependency: 'send-inn.test',
          errorType: 'ERROR_RESPONSE',
        }),
      );
    } finally {
      if (originalToJsonDescriptor) {
        Object.defineProperty(Error.prototype, 'toJSON', originalToJsonDescriptor);
      } else {
        delete (Error.prototype as unknown as Record<string, unknown>).toJSON;
      }
    }
  });
});
