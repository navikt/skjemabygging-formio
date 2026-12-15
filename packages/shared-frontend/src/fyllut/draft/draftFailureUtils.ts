import { getStatusFromErrorCode, ResponseError } from '@navikt/skjemadigitalisering-shared-domain';

type DraftOperation = 'create' | 'retrieve' | 'update' | 'delete';

const formatDraftLogMessage = (innsendingsId: string | null | undefined, message: string) =>
  innsendingsId ? `${innsendingsId}: ${message}` : message;

const getDraftFailureMetadata = (operation: DraftOperation, error: unknown) => {
  if (error instanceof ResponseError) {
    return {
      operation,
      errorCode: error.errorCode,
      status:
        error.errorCode === 'ERROR'
          ? 'UNKNOWN'
          : error.errorCode === 'FILE_TOO_MANY_PAGES'
            ? 400
            : getStatusFromErrorCode(error.errorCode),
      ...(error.correlationId && { correlationId: error.correlationId }),
    };
  }

  return { operation, errorCode: 'UNCLASSIFIED_ERROR', status: 'UNKNOWN' };
};

const shouldLogDraftFailure = (error: unknown): boolean =>
  !(
    error instanceof ResponseError &&
    error.correlationId &&
    (error.errorCode === 'ERROR' || error.errorCode === 'INTERNAL_SERVER_ERROR')
  );

export { formatDraftLogMessage, getDraftFailureMetadata, shouldLogDraftFailure };
