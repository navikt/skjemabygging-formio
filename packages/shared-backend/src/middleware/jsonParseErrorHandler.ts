import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import type { ErrorRequestHandler } from 'express';

// The parser's message can quote part of the request body, so it must not reach the logs or the response.
const jsonParseErrorHandler: ErrorRequestHandler = (error, _req, _res, next) => {
  if (error?.type === 'entity.parse.failed' || error?.type === 'entity.too.large') {
    next(new ResponseError('BAD_REQUEST', 'Invalid JSON request body'));
    return;
  }
  next(error);
};

export { jsonParseErrorHandler };
