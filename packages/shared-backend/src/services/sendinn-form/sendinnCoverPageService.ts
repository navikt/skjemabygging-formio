import {
  formsApiTranslationUtils,
  normalizeAttachmentCodeFilter,
  SendinnCoverPageRequest,
  SendinnCoverPageResult,
  submissionUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { coverPageMapper, CoverPageService } from '../cover-page';
import type { MetricServiceConfig } from '../metrics/metricService';
import { RecipientService } from '../recipient';
import { createSendinnCoverPageMetrics } from './sendinnCoverPageMetrics';
import { SendinnFormService } from './sendinnFormService';

interface SendinnCoverPageService {
  downloadCoverPage: (request: SendinnCoverPageRequest, accessToken: string) => Promise<SendinnCoverPageResult>;
}

const createSendinnCoverPageService = ({
  formService,
  coverPageService,
  recipientService,
  metrics: metricsConfig,
}: {
  formService: SendinnFormService;
  coverPageService: CoverPageService;
  recipientService: Pick<RecipientService, 'getRecipient'>;
  metrics?: MetricServiceConfig;
}): SendinnCoverPageService => {
  const metrics = createSendinnCoverPageMetrics(metricsConfig);

  const downloadCoverPage: SendinnCoverPageService['downloadCoverPage'] = async (request, accessToken) => {
    const { form, language, translations } = await formService.getForm({
      formPath: request.formPath,
      revision: request.revision,
      language: request.language,
      attachmentFilter: normalizeAttachmentCodeFilter(request.attachmentFilter),
    });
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
    metrics.paperSubmissions.increment({ source: 'ettersending' });
    return { pdfBase64 };
  };
  return { downloadCoverPage };
};

export { createSendinnCoverPageService };
export type { SendinnCoverPageService };
