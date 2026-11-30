import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import { Request } from 'express';
import { mockRequest } from '../test/testHelpers';
import { HttpError } from '../utils/errors/HttpError';
import legacyErrorToResponseError from './legacyErrorToResponseError';
import { CorsError } from './types';

describe('legacyErrorToResponseError', () => {
  it('preserves ResponseError status, correlation id fallback, and original cause', () => {
    const error = new ResponseError('SERVICE_UNAVAILABLE', 'Upstream failed') as ResponseError & {
      correlation_id?: string;
    };
    error.correlation_id = 'test-correlation-id';
    const next = vi.fn();

    legacyErrorToResponseError(error, mockRequest({}), {} as any, next);

    const forwardedError = next.mock.calls[0][0];
    expect(forwardedError).toBeInstanceOf(ResponseError);
    expect(forwardedError).toMatchObject({
      message: 'Upstream failed',
      errorCode: 'SERVICE_UNAVAILABLE',
      correlationId: 'test-correlation-id',
      userMessage: undefined,
      cause: error,
    });
  });

  it('preserves cause on CorsError', () => {
    const error = new CorsError('https://evil.test');
    const next = vi.fn();

    legacyErrorToResponseError(error, mockRequest({}), {} as any, next);

    expect(next.mock.calls[0][0]).toMatchObject({
      message: error.message,
      errorCode: 'FORBIDDEN',
      cause: error,
    });
  });

  it('maps functional HttpError with HTTP 400 to BAD_REQUEST ResponseError', () => {
    const error = new HttpError('Feil ved generering av førsteside');
    error.functional = true;
    error.http_status = 400;
    error.correlation_id = 'test-correlation-id';
    const next = vi.fn();

    legacyErrorToResponseError(error, mockRequest({}), {} as any, next);

    expect(next.mock.calls[0][0]).toMatchObject({
      message: 'Feil ved generering av førsteside',
      errorCode: 'BAD_REQUEST',
      correlationId: 'test-correlation-id',
      userMessage: 'Feil ved generering av førsteside',
      cause: error,
    });
  });

  it.each([undefined, 500, 503])(
    'normalizes functional HttpError with status %s to INTERNAL_SERVER_ERROR ResponseError',
    (status) => {
      const error = new HttpError('Feil ved generering av førsteside');
      error.functional = true;
      error.http_status = status;
      error.correlation_id = 'test-correlation-id';
      const next = vi.fn();

      legacyErrorToResponseError(error, mockRequest({}), {} as any, next);

      expect(next.mock.calls[0][0]).toMatchObject({
        message: 'Feil ved generering av førsteside',
        errorCode: 'INTERNAL_SERVER_ERROR',
        correlationId: 'test-correlation-id',
        userMessage: 'Feil ved generering av førsteside',
        cause: error,
      });
    },
  );

  it('keeps non-functional HttpError with HTTP 400 as masked INTERNAL_SERVER_ERROR', () => {
    const error = new HttpError('Feil ved autentisering');
    error.functional = false;
    error.http_status = 400;
    error.correlation_id = 'test-correlation-id';
    const next = vi.fn();

    legacyErrorToResponseError(error, mockRequest({}), {} as any, next);

    expect(next.mock.calls[0][0]).toMatchObject({
      message: 'Det oppstod en feil',
      errorCode: 'INTERNAL_SERVER_ERROR',
      correlationId: 'test-correlation-id',
      userMessage: 'Det oppstod en feil',
      cause: error,
    });
  });

  it('masks plain errors until routes are migrated to ResponseError while preserving cause', () => {
    const error = new Error('secret implementation detail') as Error & { correlation_id?: string };
    error.correlation_id = 'test-correlation-id';
    const next = vi.fn();

    legacyErrorToResponseError(error, mockRequest({}), {} as any, next);

    expect(next.mock.calls[0][0]).toMatchObject({
      message: 'Det oppstod en feil',
      errorCode: 'INTERNAL_SERVER_ERROR',
      correlationId: 'test-correlation-id',
      userMessage: 'Det oppstod en feil',
      cause: error,
    });
  });

  it('preserves cause when a non-Error value is thrown', () => {
    const thrown = { code: 'EAI_AGAIN' };
    const next = vi.fn();

    legacyErrorToResponseError(thrown, mockRequest({}), {} as any, next);

    expect(next.mock.calls[0][0]).toMatchObject({
      errorCode: 'INTERNAL_SERVER_ERROR',
      cause: thrown,
    });
  });

  describe('client aborts', () => {
    const requestWith = (state: { complete: boolean; destroyed: boolean }) =>
      ({ ...mockRequest({}), ...state }) as Request;
    const disconnectedBeforeBody = requestWith({ complete: false, destroyed: true });

    it.each([
      ['body parser', Object.assign(new Error('request aborted'), { type: 'request.aborted', status: 400 })],
      ['multer', new Error('Request aborted')],
      ['multer on close', new Error('Request closed')],
    ])('maps %s aborts to BAD_REQUEST when the client disconnected before the body was received', (_source, error) => {
      const next = vi.fn();

      legacyErrorToResponseError(error, disconnectedBeforeBody, {} as any, next);

      expect(next.mock.calls[0][0]).toMatchObject({
        message: 'Request aborted by client.',
        errorCode: 'BAD_REQUEST',
      });
      expect(next.mock.calls[0][0].cause).toBeUndefined();
    });

    it.each([
      ['the body was fully received', new Error('Request aborted'), requestWith({ complete: true, destroyed: true })],
      [
        'the connection is still open',
        new Error('Request aborted'),
        requestWith({ complete: false, destroyed: false }),
      ],
      ['the error is unrelated', new Error('Upstream failed'), disconnectedBeforeBody],
    ])('keeps INTERNAL_SERVER_ERROR when %s', (_case, error, req) => {
      const next = vi.fn();

      legacyErrorToResponseError(error, req, {} as any, next);

      expect(next.mock.calls[0][0]).toMatchObject({
        message: 'Det oppstod en feil',
        errorCode: 'INTERNAL_SERVER_ERROR',
      });
    });
  });

  it.each(['BAD_REQUEST', 'NOT_FOUND', 'FORBIDDEN', 'SERVICE_UNAVAILABLE'] as const)(
    'passes explicit %s ResponseError through unchanged',
    (errorCode) => {
      const error = new ResponseError(errorCode, 'Request failed', 'corr-id', 'Request failed');
      const next = vi.fn();

      legacyErrorToResponseError(error, mockRequest({}), {} as any, next);

      expect(next.mock.calls[0][0]).toBe(error);
    },
  );
});
