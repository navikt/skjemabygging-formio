import {
  Form,
  FormsApiTranslationMap,
  formsApiTranslationUtils,
  ReceiptSummary,
  Submission,
  SubmissionMethod,
  TranslationLang,
} from '@navikt/skjemadigitalisering-shared-domain';
import renderApplicationPdf from '../../form-components/renderApplicationPdf';
import type { LogMetadata } from '../../shared';
import base64Util from '../../util/base64/base64Util';
import type { ApplicationService, ApplicationType } from '../application';
import type { ApplicationPdfService } from '../application-pdf';
import { createPdfFooterVersion, PdfFooterVersionOptions } from '../application-pdf/pdfFooterVersion';
import { mapToReceiptSummary } from './receiptMapper';
import { assembleSubmitApplicationRequest } from './submitApplicationRequest';

interface PdfFooterConfig extends PdfFooterVersionOptions {
  isDelingslenke?: boolean;
}

interface CreateApplicationSubmissionServiceProps {
  applicationService: Pick<ApplicationService, 'submitApplication'>;
  applicationPdfService: ApplicationPdfService;
  pdfFooter: PdfFooterConfig;
}

interface ApplicationSubmissionProps {
  type: ApplicationType;
  form: Form;
  translations: FormsApiTranslationMap;
  submission: Submission;
  language: TranslationLang;
  submissionMethod?: SubmissionMethod;
  innsendingsId: string;
  accessToken: string;
  pdfAccessToken: string;
  logMeta?: LogMetadata;
}

interface ApplicationSubmissionResult {
  pdfBase64: string;
  receipt: ReceiptSummary;
}

interface ApplicationSubmissionService {
  submit: (props: ApplicationSubmissionProps) => Promise<ApplicationSubmissionResult>;
}

const createApplicationSubmissionService = ({
  applicationService,
  applicationPdfService,
  pdfFooter,
}: CreateApplicationSubmissionServiceProps): ApplicationSubmissionService => {
  const { isDelingslenke, ...pdfFooterVersionOptions } = pdfFooter;

  const submit = async ({
    type,
    form,
    translations,
    submission,
    language,
    submissionMethod,
    innsendingsId,
    accessToken,
    pdfAccessToken,
    logMeta,
  }: ApplicationSubmissionProps): Promise<ApplicationSubmissionResult> => {
    const pdfFormData = renderApplicationPdf({
      form,
      submission,
      language,
      translations,
      submissionMethod,
      appConfig: {
        config: {
          gitVersion: createPdfFooterVersion(form, pdfFooterVersionOptions),
          isDelingslenke,
        },
      },
    });
    const applicationPdfBase64 = await applicationPdfService.createPdf({
      accessToken: pdfAccessToken,
      pdfFormData,
    });
    const applicationPdf = base64Util.requireBase64Decode(
      applicationPdfBase64,
      'Failed to decode generated application PDF',
    );

    const translate = formsApiTranslationUtils.createTranslate(translations, language);
    const submitRequest = assembleSubmitApplicationRequest(
      innsendingsId,
      form,
      submission,
      language,
      Array.from(applicationPdf),
      translate,
      submissionMethod,
    );
    const submitResponse = await applicationService.submitApplication({
      accessToken,
      body: submitRequest,
      innsendingsId,
      logMeta,
      type,
    });

    return {
      pdfBase64: Buffer.from(applicationPdf).toString('base64'),
      receipt: mapToReceiptSummary(submitResponse),
    };
  };

  return { submit };
};

export { createApplicationSubmissionService };
export type {
  ApplicationSubmissionProps,
  ApplicationSubmissionResult,
  ApplicationSubmissionService,
  CreateApplicationSubmissionServiceProps,
};
