import {
  ErrorResponse,
  getErrorCodeFromStatus,
  ResponseError,
  TEXTS,
} from '@navikt/skjemadigitalisering-shared-domain';

enum MimeType {
  JSON = 'application/json',
  TEXT = 'text/plain',
  PDF = 'application/pdf',
  MULTIPART_FORM_DATA = 'multipart/form-data',
  OCTET_STREAM = 'application/octet-stream',
}

enum SubmissionMethodType {
  DIGITAL = 'digital',
  PAPER = 'paper',
}

interface FetchHeader {
  'Content-Type'?: MimeType;
  Accept?: MimeType;
  'Fyllut-Submission-Method'?: SubmissionMethodType;
  'x-innsendingsid'?: string;
  'x-correlation-id'?: string;
  NologinToken?: string;
}

const defaultHeaders = (headers?: FetchHeader) => {
  return {
    'Content-Type': MimeType.JSON,
    Accept: MimeType.JSON,
    ...headers,
  };
};

const get = async <T>(url: string, headers?: FetchHeader): Promise<T> => {
  const response = await fetch(url, {
    method: 'GET',
    headers: defaultHeaders(headers),
  });

  return await handleResponse(response);
};

const post = async <T>(url: string, body: object, headers?: FetchHeader): Promise<T> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: defaultHeaders(headers),
    body: JSON.stringify(body),
  });

  return await handleResponse(response);
};

const postFile = async <T>(url: string, body: FormData, headers?: FetchHeader): Promise<T> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: MimeType.JSON,
      ...headers,
    },
    body,
  });

  return await handleResponse(response);
};

const httpDelete = async <T>(url: string, body?: object, headers?: FetchHeader): Promise<T> => {
  const response = await fetch(url, {
    method: 'DELETE',
    headers: defaultHeaders(headers),
    body: JSON.stringify(body),
  });

  return await handleResponse(response);
};

const put = async <T>(url: string, body: object, headers?: FetchHeader): Promise<T> => {
  const response = await fetch(url, {
    method: 'PUT',
    headers: defaultHeaders(headers),
    body: JSON.stringify(body),
  });

  return await handleResponse(response);
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    let errorResponse: Partial<ErrorResponse> = {};
    if (isResponseType(response, MimeType.JSON)) {
      errorResponse = (await response.json()) as Partial<ErrorResponse>;
    } else if (isResponseType(response, MimeType.TEXT)) {
      errorResponse.message = await response.text();
    }

    throw new ResponseError(
      errorResponse.errorCode ?? getErrorCodeFromStatus(response.status),
      errorResponse.message || response.statusText,
      errorResponse.correlationId,
      errorResponse.userMessage ?? TEXTS.statiske.error.serverErrorTitle,
    );
  }

  if (isResponseType(response, MimeType.JSON)) {
    return response.json();
  } else if (isResponseType(response, MimeType.TEXT)) {
    return await response.text();
  } else if (isResponseType(response, MimeType.PDF) || isResponseType(response, MimeType.OCTET_STREAM)) {
    return await response.blob();
  } else {
    return response;
  }
};

const isResponseType = (response: Response, mimeType: MimeType) => {
  const contentType = response.headers.get('Content-Type');
  return contentType && contentType.includes(mimeType);
};

const isAuthenticationError = (error: unknown): error is ResponseError =>
  error instanceof ResponseError &&
  (error.errorCode === 'UNAUTHORIZED' || error.errorCode === 'FORBIDDEN' || error.errorCode === 'LOGIN_TIMEOUT');

const http = {
  get,
  post,
  put,
  postFile,
  delete: httpDelete,
  MimeType,
  ResponseError,
  isAuthenticationError,
  SubmissionMethodType,
};

export default http;

export type { FetchHeader };
