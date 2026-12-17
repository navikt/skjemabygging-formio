import { Submission, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import {
  toAttachmentFilesValidationFields,
  toAttachmentValueValidationFields,
} from '../../components/attachment/attachmentValidation';
import { ValidationField } from '../../context/validation/validationTypes';

const PERSONAL_ID_PAGE_KEY = 'personal-id';

const resolvePersonalIdPageFields = (
  pageKey: string,
  submission: Submission | undefined,
): ValidationField[] | undefined => {
  if (pageKey !== PERSONAL_ID_PAGE_KEY) return undefined;
  const input = {
    attachmentId: PERSONAL_ID_PAGE_KEY,
    label: TEXTS.statiske.uploadId.label,
    required: true,
    attachment: submission?.attachments?.find((item) => item.attachmentId === PERSONAL_ID_PAGE_KEY),
    requiredFilesMessage: TEXTS.statiske.uploadId.missingUploadError,
  };
  return [...toAttachmentValueValidationFields(input), ...toAttachmentFilesValidationFields(input)];
};

export { PERSONAL_ID_PAGE_KEY, resolvePersonalIdPageFields };
