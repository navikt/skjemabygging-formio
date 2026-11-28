import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import type { Response as ExpressResponse, Request } from 'express';
import { createApplicationService } from '../../services/application/applicationService';
import http from '../../shared/http/http';
import { logger } from '../../shared/logger/logger';
import errorHandler from './errorHandler';

const createResponse = () => {
  const res = { locals: {} } as ExpressResponse;
  res.header = vi.fn().mockReturnValue(res);
  res.contentType = vi.fn().mockReturnValue(res);
  res.status = vi.fn().mockReturnValue(res);
  res.send = vi.fn().mockReturnValue(res);
  return res;
};

const createFetchError = (code: string, message = 'other side closed') =>
  new TypeError('fetch failed', {
    cause: Object.assign(new Error(message), { code }),
  });

describe('errorHandler', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['error', new ResponseError('INTERNAL_SERVER_ERROR', 'Failed', 'corr-1'), 500],
    ['warn', new ResponseError('SERVICE_UNAVAILABLE', 'Unavailable', 'corr-1'), 503],
  ] as const)('logs at %s level and marks the response as already logged', (level, error, status) => {
    const logSpy = vi.spyOn(logger, level).mockImplementation(() => logger);
    const res = createResponse();

    errorHandler(error, {} as Request, res, vi.fn());

    expect(logSpy).toHaveBeenCalledOnce();
    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.locals.errorAlreadyLogged).toBe(true);
  });

  it('logs dependency fields after exhausted socket retry without exposing them in the client response', async () => {
    const firstError = createFetchError('UND_ERR_SOCKET');
    const secondError = createFetchError('UND_ERR_SOCKET');
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(firstError).mockRejectedValueOnce(secondError);
    vi.spyOn(logger, 'warn').mockImplementation(() => logger);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    const thrownError = await http.get('https://kodeverk.intern.nav.no/api/v1/koder').catch((err: unknown) => err);

    expect(thrownError).toBe(secondError);

    errorHandler(thrownError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        dependency: 'kodeverk.intern.nav.no',
        errorType: 'NETWORK_ERROR',
        causeCode: 'UND_ERR_SOCKET',
      }),
    );
    const clientPayload = (res.send as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(clientPayload).not.toHaveProperty('dependency');
    expect(clientPayload).not.toHaveProperty('errorType');
    expect(clientPayload).not.toHaveProperty('causeCode');
  });

  it('classifies applicationService.updateApplication connect timeouts as TIMEOUT', async () => {
    const connectTimeoutError = createFetchError('UND_ERR_CONNECT_TIMEOUT', 'Connect Timeout Error');
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(connectTimeoutError);
    vi.spyOn(logger, 'info').mockImplementation(() => logger);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();
    const service = createApplicationService({ baseUrl: 'https://send-inn.test' });

    const thrownError = await service
      .updateApplication({
        accessToken: 'token',
        innsendingsId: '12345678-1234-1234-1234-12345678abcd',
        body: { formPath: 'nav123' },
      })
      .catch((err: unknown) => err);

    errorHandler(thrownError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        dependency: 'send-inn.test',
        errorType: 'TIMEOUT',
        causeCode: 'UND_ERR_CONNECT_TIMEOUT',
      }),
    );
  });

  it('classifies AbortSignal TimeoutError during body read as TIMEOUT', async () => {
    const controller = new AbortController();
    const timeoutError = new DOMException('Request timed out', 'TimeoutError');
    const body = new ReadableStream({
      start: (streamController) => {
        controller.signal.addEventListener('abort', () => streamController.error(controller.signal.reason));
      },
    });
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(body, { headers: { 'Content-Type': 'application/json' } }),
    );
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    const request = http.get('https://forms-api.intern.nav.no/v1/forms', { signal: controller.signal });
    await Promise.resolve();
    controller.abort(timeoutError);
    const thrownError = await request.catch((err: unknown) => err);

    expect(thrownError).toBe(timeoutError);

    errorHandler(thrownError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        dependency: 'forms-api.intern.nav.no',
        errorType: 'TIMEOUT',
        causeCode: 'TimeoutError',
      }),
    );
  });

  it.each([
    [500, 'error'],
    [503, 'warn'],
  ] as const)('classifies HTTP %i responses as ERROR_RESPONSE without causeCode', async (status, level) => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ message: `Upstream ${status}` }), {
        status,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.spyOn(logger, 'warn').mockImplementation(() => logger);
    const logSpy = vi.spyOn(logger, level).mockImplementation(() => logger);
    const res = createResponse();

    const thrownError = await http
      .get('https://innsending-api.team-soknad/fyllUt/v1/soknad/123', { suppressTransportLogs: true })
      .catch((err: unknown) => err);

    errorHandler(thrownError, {} as Request, res, vi.fn());

    expect(logSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        dependency: 'innsending-api.team-soknad',
        errorType: 'ERROR_RESPONSE',
      }),
    );
    expect(logSpy.mock.calls[0][0]).not.toHaveProperty('causeCode');
  });

  it('classifies DNS EAI_AGAIN without http.ts using node hostname', () => {
    const dnsError = Object.assign(new Error('getaddrinfo EAI_AGAIN proxy.intern.nav.no'), {
      code: 'EAI_AGAIN',
      hostname: 'proxy.intern.nav.no',
    });
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    errorHandler(new TypeError('fetch failed', { cause: dnsError }), {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        dependency: 'proxy.intern.nav.no',
        errorType: 'NETWORK_ERROR',
        causeCode: 'EAI_AGAIN',
      }),
    );
  });

  it('classifies wrapped legacy HttpError with http_url without http.ts', () => {
    const legacyError = Object.assign(new Error('Upstream failed'), {
      http_url: 'https://foerstesidegenerator.intern.nav.no/foersteside',
      http_status: 502,
    });
    const wrapped = new ResponseError('INTERNAL_SERVER_ERROR', 'Det oppstod en feil', 'corr-1', 'Det oppstod en feil', {
      cause: legacyError,
    });
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    errorHandler(wrapped, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        dependency: 'foerstesidegenerator.intern.nav.no',
        errorType: 'ERROR_RESPONSE',
      }),
    );
    expect(errorSpy.mock.calls[0][0]).not.toHaveProperty('causeCode');
  });

  it('classifies JWKSTimeout as TIMEOUT without guessing dependency', () => {
    const jwksError = Object.assign(new Error('request timed out'), {
      name: 'JWKSTimeout',
      code: 'ERR_JWKS_TIMEOUT',
    });
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    errorHandler(jwksError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        errorType: 'TIMEOUT',
        causeCode: 'ERR_JWKS_TIMEOUT',
      }),
    );
    expect(errorSpy.mock.calls[0][0]).not.toHaveProperty('dependency');
  });

  it('classifies AggregateError network causes as NETWORK_ERROR', () => {
    const refused = Object.assign(new Error('connect ECONNREFUSED'), { code: 'ECONNREFUSED' });
    const aggregate = new AggregateError([refused], 'All connections failed');
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    errorHandler(new TypeError('fetch failed', { cause: aggregate }), {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        errorType: 'NETWORK_ERROR',
        causeCode: 'ECONNREFUSED',
      }),
    );
  });

  it('ignores caller AbortError even when thrown through http.get', async () => {
    const abortError = new DOMException('The operation was aborted.', 'AbortError');
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(abortError);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    const thrownError = await http.get('https://example.test/resource').catch((err: unknown) => err);

    errorHandler(thrownError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledOnce();
    const logged = errorSpy.mock.calls[0][0];
    expect(logged).not.toHaveProperty('dependency');
    expect(logged).not.toHaveProperty('errorType');
    expect(logged).not.toHaveProperty('causeCode');
  });

  it('ignores internal errors, circular causes, and arbitrary hostname properties', () => {
    const circular = new Error('Circular error') as Error & { cause?: unknown };
    circular.cause = circular;
    const arbitraryHostname = Object.assign(new Error('Validation error'), {
      hostname: 'not-a-dependency.internal',
      code: 'ERR_INVALID_ARG_TYPE',
    });

    for (const err of [new Error('Plain failure'), circular, arbitraryHostname]) {
      const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
      const res = createResponse();

      errorHandler(err, {} as Request, res, vi.fn());

      const logged = errorSpy.mock.calls[0][0];
      expect(logged).not.toHaveProperty('dependency');
      expect(logged).not.toHaveProperty('errorType');
      expect(logged).not.toHaveProperty('causeCode');
      errorSpy.mockRestore();
    }
  });

  it('does not crash on frozen fetch errors', async () => {
    const frozenError = Object.freeze(new TypeError('fetch failed'));
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(frozenError);
    const errorSpy = vi.spyOn(logger, 'error').mockImplementation(() => logger);
    const res = createResponse();

    const thrownError = await http.get('https://frozen.test/resource').catch((err: unknown) => err);

    expect(thrownError).toBe(frozenError);

    errorHandler(thrownError, {} as Request, res, vi.fn());

    expect(errorSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        errorType: 'NETWORK_ERROR',
      }),
    );
    expect(errorSpy.mock.calls[0][0]).not.toHaveProperty('dependency');
  });

  it('omits cause, dependency, and upstream body when serializing wrapped upload ResponseError', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          message: 'Upload rejected',
          details: 'sensitive-upstream-body',
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json', 'x-correlation-id': 'corr-upload' },
        },
      ),
    );
    vi.spyOn(logger, 'info').mockImplementation(() => logger);
    vi.spyOn(logger, 'warn').mockImplementation(() => logger);
    const service = createApplicationService({ baseUrl: 'https://send-inn.test' });

    const thrownError = await service
      .uploadAttachment({
        accessToken: 'token',
        attachmentId: 'attachment-1',
        correlationId: 'corr-upload',
        fileBlob: new Blob(['file']),
        fileName: 'file.pdf',
        innsendingsId: '12345678-1234-1234-1234-12345678abcd',
        type: 'digital',
      })
      .catch((err: unknown) => err);

    const serialized = JSON.stringify(thrownError);
    const parsed = JSON.parse(serialized);
    expect(Object.keys(parsed).sort()).toEqual(['correlationId', 'errorCode', 'message', 'stack', 'userMessage']);
    expect(serialized).not.toContain('sensitive-upstream-body');
    expect(serialized).not.toContain('send-inn.test');
    expect(parsed).not.toHaveProperty('cause');
    expect(parsed).not.toHaveProperty('body');
    expect(parsed).not.toHaveProperty('dependency');
  });
});
