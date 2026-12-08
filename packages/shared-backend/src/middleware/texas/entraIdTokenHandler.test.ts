import { describe, expect, it, vi } from 'vitest';
import { createEntraIdTokenHandler, getEntraIdToken } from './entraIdTokenHandler';
import { createLogger, createNext, createRequest, createResponse, jsonResponse } from './testUtils';

const tokenEndpoint = 'http://texas.example/token';
const target = 'api://proxy/.default';

describe('createEntraIdTokenHandler', () => {
  it('throws without a token endpoint or dev token', () => {
    expect(() => createEntraIdTokenHandler({ tokenEndpoint: '', target, logger: createLogger() })).toThrowError(
      'Missing Entra ID token endpoint configuration',
    );
  });

  it('gets a token for the target from Texas', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ access_token: 'entra-token' }));
    const res = createResponse();
    const { next, spy } = createNext();

    await createEntraIdTokenHandler({ tokenEndpoint, target, logger: createLogger(), fetchImpl })(
      createRequest(),
      res,
      next,
    );

    expect(spy).toHaveBeenCalledWith(undefined);
    expect(getEntraIdToken(res, target)).toBe('entra-token');
    const [, init] = fetchImpl.mock.calls[0];
    expect(Object.fromEntries(init?.body as URLSearchParams)).toEqual({ identity_provider: 'entra_id', target });
  });

  it('uses the dev token without calling Texas', async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    const res = createResponse();
    const { next } = createNext();

    await createEntraIdTokenHandler({
      tokenEndpoint,
      target,
      logger: createLogger(),
      devToken: 'dev-token',
      fetchImpl,
    })(createRequest(), res, next);

    expect(fetchImpl).not.toHaveBeenCalled();
    expect(getEntraIdToken(res, target)).toBe('dev-token');
  });

  it('passes SERVICE_UNAVAILABLE to next when Texas fails', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ access_token: '' }));
    const { next, spy } = createNext();

    await createEntraIdTokenHandler({ tokenEndpoint, target, logger: createLogger(), fetchImpl })(
      createRequest(),
      createResponse(),
      next,
    );

    expect(spy.mock.calls[0][0]).toMatchObject({ errorCode: 'SERVICE_UNAVAILABLE' });
  });
});
