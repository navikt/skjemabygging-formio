type ErrorCode =
  | 'ERROR' // Default error code
  | 'WARNING' // Default warning code
  | 'CONFLICT' // Http 409
  | 'FILE_TOO_MANY_PAGES' // Too many pages in PDF
  | 'BAD_REQUEST' // Http 400
  | 'UNAUTHORIZED' // Http 401
  | 'TOO_MANY_REQUESTS' // Http 429
  | 'FORBIDDEN' // Http 403
  | 'NOT_FOUND' // Http 404
  | 'METHOD_NOT_ALLOWED' // Http 405
  | 'LOGIN_TIMEOUT' // Http 440
  | 'INTERNAL_SERVER_ERROR' // Http 500
  | 'SERVICE_UNAVAILABLE'; // Http 503

interface ErrorResponse {
  message: string;
  errorCode: ErrorCode;
  userMessage?: string;
  correlationId?: string;
}

const getErrorCodeFromStatus = (status: number): ErrorCode => {
  switch (status) {
    case 400:
      return 'BAD_REQUEST';
    case 401:
      return 'UNAUTHORIZED';
    case 403:
      return 'FORBIDDEN';
    case 404:
      return 'NOT_FOUND';
    case 405:
      return 'METHOD_NOT_ALLOWED';
    case 409:
      return 'CONFLICT';
    case 429:
      return 'TOO_MANY_REQUESTS';
    case 440:
      return 'LOGIN_TIMEOUT';
    case 500:
      return 'INTERNAL_SERVER_ERROR';
    case 503:
      return 'SERVICE_UNAVAILABLE';
    default:
      return 'ERROR';
  }
};

const getStatusFromErrorCode = (errorCode: ErrorCode): number => {
  switch (errorCode) {
    case 'BAD_REQUEST':
      return 400;
    case 'UNAUTHORIZED':
      return 401;
    case 'FORBIDDEN':
      return 403;
    case 'NOT_FOUND':
      return 404;
    case 'METHOD_NOT_ALLOWED':
      return 405;
    case 'CONFLICT':
      return 409;
    case 'TOO_MANY_REQUESTS':
      return 429;
    case 'LOGIN_TIMEOUT':
      return 440;
    case 'INTERNAL_SERVER_ERROR':
      return 500;
    case 'SERVICE_UNAVAILABLE':
      return 503;
    default:
      return 500;
  }
};

const getResponseErrorData = (error: unknown): Pick<ErrorResponse, 'errorCode' | 'message'> | undefined => {
  if (
    typeof error !== 'object' ||
    error === null ||
    !('errorCode' in error) ||
    typeof error.errorCode !== 'string' ||
    !('message' in error) ||
    typeof error.message !== 'string'
  ) {
    return undefined;
  }

  return {
    errorCode: error.errorCode as ErrorCode,
    message: error.message,
  };
};

const hasErrorCode = (error: unknown, errorCode: ErrorCode): boolean =>
  getResponseErrorData(error)?.errorCode === errorCode;

class ResponseError extends Error {
  public readonly errorCode: ErrorCode;
  public readonly userMessage: string | undefined;
  public readonly correlationId: string | undefined;

  /**
   * @param errorCode     Specific error code, will affect logging level and status code.
   * @param message       Internal english error message for logging and debugging, but it is visible in error response.
   * @param correlationId Send inn correlation id.
   * @param userMessage   Message intended for the end user and to be used in the translate() function.
   * @param options       Standard Error options, e.g. `{ cause }`.
   */
  constructor(
    errorCode: ErrorCode,
    message: string,
    correlationId?: string,
    userMessage?: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.errorCode = errorCode;
    this.correlationId = correlationId;
    this.userMessage = userMessage;
  }

  toJSON() {
    return {
      stack: this.stack,
      message: this.message,
      errorCode: this.errorCode,
      correlationId: this.correlationId,
      userMessage: this.userMessage,
    };
  }
}

class HttpResponseError extends ResponseError {
  public readonly body: any;
  public readonly dependency: string | undefined;

  constructor(
    errorCode: ErrorCode,
    message: string,
    correlationId?: string,
    body?: any,
    userMessage?: string,
    dependency?: string,
    options?: ErrorOptions,
  ) {
    super(errorCode, message, correlationId, userMessage, options);
    this.body = body;
    this.dependency = dependency;
  }
}

export {
  HttpResponseError,
  ResponseError,
  getErrorCodeFromStatus,
  getResponseErrorData,
  getStatusFromErrorCode,
  hasErrorCode,
};
export type { ErrorCode, ErrorResponse };
