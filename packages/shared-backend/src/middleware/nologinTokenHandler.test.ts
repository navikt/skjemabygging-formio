import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { createNologinTokenService } from '../services/nologin';
import { createNologinTokenHandler, getNologinContext } from './nologinTokenHandler';

const jwtSecret = 'test-secret';
const nologinTokenHandler = createNologinTokenHandler({
  nologinTokenService: createNologinTokenService({ jwtSecret, tokenLifetimeHours: 2 }),
});

const mockRequest = (headers: Record<string, string>) =>
  ({ header: (name: string) => headers[name] }) as unknown as Request;
const mockResponse = () => ({ locals: {}, sendStatus: vi.fn() }) as unknown as Response;

describe('nologinTokenHandler', () => {
  it('should verify a valid nologin token and set nologin context on response', () => {
    const token = jwt.sign({ purpose: 'nologin', innsendingsId: '123' }, jwtSecret, { expiresIn: '2h' });
    const req = mockRequest({ NologinToken: token });
    const res = mockResponse();
    const next = vi.fn();
    nologinTokenHandler(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(getNologinContext(res)?.innsendingsId).toBe('123');
  });

  it('should fail due to invalid purpose', () => {
    const token = jwt.sign({ purpose: 'other' }, jwtSecret, { expiresIn: '2h' });
    const req = mockRequest({ NologinToken: token });
    const res = mockResponse();
    const next = vi.fn();
    nologinTokenHandler(req, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
    expect(getNologinContext(res)).toBeUndefined();
  });

  it('should fail since token is expired', () => {
    const token = jwt.sign({ purpose: 'other' }, jwtSecret, { expiresIn: '0s' });
    const req = mockRequest({ NologinToken: token });
    const res = mockResponse();
    const next = vi.fn();
    nologinTokenHandler(req, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
    expect(getNologinContext(res)).toBeUndefined();
  });

  it('should fail due to missing token', () => {
    const req = mockRequest({});
    const res = mockResponse();
    const next = vi.fn();
    nologinTokenHandler(req, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
    expect(getNologinContext(res)).toBeUndefined();
  });
});
