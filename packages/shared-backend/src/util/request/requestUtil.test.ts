import { Request } from 'express';
import { describe, expect, it } from 'vitest';
import requestUtil from './requestUtil';

const mockRequest = ({
  params = {},
  headers = {},
  body = {},
  query = {},
}: {
  params?: Record<string, string | string[] | undefined>;
  headers?: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
  query?: Record<string, unknown>;
}) =>
  ({
    params,
    headers,
    body,
    query,
  }) as unknown as Request;

describe('requestUtil', () => {
  describe('getStringParam', () => {
    it('returns the value for a single string route param', () => {
      expect(requestUtil.getStringParam(mockRequest({ params: { formPath: 'form-path' } }), 'formPath')).toBe(
        'form-path',
      );
    });

    it('throws when the route param is missing', () => {
      expect(() => requestUtil.getStringParam(mockRequest({ params: { formPath: undefined } }), 'formPath')).toThrow(
        'Missing route param "formPath"',
      );
    });

    it('throws when the route param is an array', () => {
      expect(() => requestUtil.getStringParam(mockRequest({ params: { formPath: ['a', 'b'] } }), 'formPath')).toThrow(
        'Route param "formPath" must be a single string value',
      );
    });

    it('returns undefined when the optional route param is missing', () => {
      expect(
        requestUtil.getStringParam(mockRequest({ params: { fileId: undefined } }), 'fileId', true),
      ).toBeUndefined();
    });
  });

  describe('getBodyValue', () => {
    it('returns the value for an existing body field', () => {
      expect(requestUtil.getBodyValue(mockRequest({ body: { submission: 'payload' } }), 'submission')).toBe('payload');
    });

    it('throws when the body field is missing', () => {
      expect(() => requestUtil.getBodyValue(mockRequest({ body: {} }), 'submission')).toThrow(
        'Missing body value "submission"',
      );
    });

    it('returns undefined when the optional body field is missing', () => {
      expect(requestUtil.getBodyValue(mockRequest({ body: {} }), 'submission', true)).toBeUndefined();
    });
  });

  describe('header token helpers', () => {
    it('returns AzureAccessToken from headers', () => {
      expect(requestUtil.getAzureAccessToken(mockRequest({ headers: { AzureAccessToken: 'azure-token' } }))).toBe(
        'azure-token',
      );
    });

    it('returns PdfAccessToken from headers', () => {
      expect(requestUtil.getPdfAccessToken(mockRequest({ headers: { PdfAccessToken: 'pdf-token' } }))).toBe(
        'pdf-token',
      );
    });

    it('returns MergePdfToken from headers', () => {
      expect(requestUtil.getMergePdfToken(mockRequest({ headers: { MergePdfToken: 'merge-token' } }))).toBe(
        'merge-token',
      );
    });

    it('throws when PdfAccessToken header is missing', () => {
      expect(() => requestUtil.getPdfAccessToken(mockRequest({ headers: {} }))).toThrow(
        'Could not find PdfAccessToken in request headers',
      );
    });

    it('returns undefined for an optional missing header', () => {
      expect(requestUtil.getHeader(mockRequest({ headers: {} }), 'AzureAccessToken', true)).toBeUndefined();
    });
  });

  describe('getStringQuery', () => {
    it('returns the value for a single string query param', () => {
      expect(requestUtil.getStringQuery(mockRequest({ query: { properties: 'sokerFornavn' } }), 'properties')).toBe(
        'sokerFornavn',
      );
    });

    it('throws when the query param is missing', () => {
      expect(() => requestUtil.getStringQuery(mockRequest({ query: {} }), 'properties')).toThrow(
        'Missing query param "properties"',
      );
    });

    it('returns undefined when the optional query param is missing', () => {
      expect(requestUtil.getStringQuery(mockRequest({ query: {} }), 'properties', true)).toBeUndefined();
    });

    it('returns undefined when the optional query param is not a string', () => {
      expect(
        requestUtil.getStringQuery(
          mockRequest({ query: { properties: ['sokerFornavn', 'sokerEtternavn'] } }),
          'properties',
          true,
        ),
      ).toBeUndefined();
    });
  });

  describe('getStringArrayQuery', () => {
    it.each([
      ['a single value', 'K1', ['K1']],
      ['repeated values', ['K1', 'K2'], ['K1', 'K2']],
    ])('returns %s as a list', (_description, filter, expected) => {
      expect(requestUtil.getStringArrayQuery(mockRequest({ query: { filter } }), 'filter')).toEqual(expected);
    });

    it('throws when the query param is missing', () => {
      expect(() => requestUtil.getStringArrayQuery(mockRequest({ query: {} }), 'filter')).toThrow(
        'Missing query param "filter"',
      );
    });

    it('returns undefined when the optional query param is missing', () => {
      expect(requestUtil.getStringArrayQuery(mockRequest({ query: {} }), 'filter', true)).toBeUndefined();
    });

    it.each([{ code: 'K1' }, ['K1', { code: 'K2' }]])('throws when the query param is %j', (filter) => {
      expect(() => requestUtil.getStringArrayQuery(mockRequest({ query: { filter } }), 'filter', true)).toThrow(
        'Query param "filter" must be a string or a list of strings',
      );
    });
  });

  describe('getPositiveIntegerQuery', () => {
    it('returns the value as a number', () => {
      expect(requestUtil.getPositiveIntegerQuery(mockRequest({ query: { revision: '3' } }), 'revision')).toBe(3);
    });

    it('throws when the query param is missing', () => {
      expect(() => requestUtil.getPositiveIntegerQuery(mockRequest({ query: {} }), 'revision')).toThrow(
        'Missing query param "revision"',
      );
    });

    it('returns undefined when the optional query param is missing', () => {
      expect(requestUtil.getPositiveIntegerQuery(mockRequest({ query: {} }), 'revision', true)).toBeUndefined();
    });

    it.each(['', '0', 'abc', '1.5', ['1', '2'], { value: '1' }])('throws when the query param is %j', (revision) => {
      expect(() => requestUtil.getPositiveIntegerQuery(mockRequest({ query: { revision } }), 'revision', true)).toThrow(
        'Query param "revision" must be a positive integer',
      );
    });
  });

  describe('getQueryObject', () => {
    it('returns the query object', () => {
      expect(requestUtil.getQueryObject(mockRequest({ query: { properties: 'sokerFornavn' } }))).toEqual({
        properties: 'sokerFornavn',
      });
    });
  });

  describe('getFile', () => {
    it('returns the uploaded file when buffer is present', () => {
      const req = { file: { buffer: Buffer.from('x'), mimetype: 'text/plain' } } as unknown as Request;
      expect(requestUtil.getFile(req)).toMatchObject({ mimetype: 'text/plain' });
    });

    it('returns the uploaded file when temp file path is present', () => {
      const req = { file: { path: '/tmp/file', mimetype: 'text/plain' } } as unknown as Request;
      expect(requestUtil.getFile(req)).toMatchObject({ path: '/tmp/file' });
    });
  });
});
