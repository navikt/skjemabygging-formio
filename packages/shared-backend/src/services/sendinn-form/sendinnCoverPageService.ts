import {
  formsApiTranslationUtils,
  normalizeAttachmentCodeFilter,
  ResponseError,
  SendinnCoverPageRequest,
  SendinnCoverPageResult,
  submissionUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { coverPageMapper, CoverPageService } from '../cover-page';
import { RecipientService } from '../recipient';
import { SendinnFormService } from './sendinnFormService';

interface SendinnCoverPageService {
  downloadCoverPage: (request: SendinnCoverPageRequest, accessToken: string) => Promise<SendinnCoverPageResult>;
}

const createSendinnCoverPageService = ({
  formService,
  coverPageService,
  recipientService,
}: {
  formService: SendinnFormService;
  coverPageService: CoverPageService;
  recipientService: Pick<RecipientService, 'getRecipient'>;
}): SendinnCoverPageService => {
  const downloadCoverPage: SendinnCoverPageService['downloadCoverPage'] = async (request, accessToken) => {
    const { form, language, translations, submissionMethods } = await formService.getForm({
      formPath: request.formPath,
      revision: request.revision,
      language: request.language,
      attachmentFilter: normalizeAttachmentCodeFilter(request.attachmentFilter),
    });
    if (!submissionMethods.includes('paper')) {
      throw new ResponseError('NOT_FOUND', 'Paper subsequent submission is unavailable');
    }
    const translate = formsApiTranslationUtils.createTranslate(translations, language);
    const recipient = await recipientService.getRecipient({ recipientId: form.properties.mottaksadresseId });
    const data = coverPageMapper.createDownloadDataFromSubmission({
      form,
      submission: request.submission,
      type: 'ETTERSENDELSE',
      languageCode: language,
      recipient,
      unitNumber: submissionUtils.getFirstAnsweredValueByType(form.components, 'navUnitSelect', request.submission),
      translate,
    });
    const pdfBase64 = await coverPageService.downloadCoverPage({
      data,
      accessToken,
      languageCode: language,
      translate,
    });
    return { pdfBase64 };
  };
  return { downloadCoverPage };
};

export { createSendinnCoverPageService };
export type { SendinnCoverPageService };
