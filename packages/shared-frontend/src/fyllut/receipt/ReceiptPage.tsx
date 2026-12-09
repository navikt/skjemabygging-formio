import { VStack } from '@navikt/ds-react';
import {
  dateUtils,
  Form,
  ReceiptSummary,
  submissionTypesUtils,
  TEXTS,
} from '@navikt/skjemadigitalisering-shared-domain';
import { useNavigationType } from 'react-router';
import SkyraSurvey from '../../components/skyra-survey/SkyraSurvey';
import { useFormDefinitionSubmissionMethod } from '../../context/form-definition/FormDefinitionContext';
import { useLanguage } from '../../context/language/LanguageContext';
import { downloadBlob } from '../../utils/blob';
import { sanitizeHtml } from '../../utils/sanitizeHtml';
import { useFormActions } from '../context/form-actions/FormActionsContext';
import { useIntegration } from '../context/integration/IntegrationContext';
import FormHeader from '../layout/FormHeader';
import { createApplicationPdfFileName } from '../submission/createApplicationPdfFileName';
import ReceiptActions from './ReceiptActions';
import ReceiptAlert from './ReceiptAlert';
import styles from './ReceiptPage.module.css';
import ReceiptPendingDocuments from './ReceiptPendingDocuments';
import ReceiptReceivedDocuments from './ReceiptReceivedDocuments';

interface Props {
  form: Pick<Form, 'path' | 'title' | 'skjemanummer' | 'properties'>;
  receipt?: ReceiptSummary;
  pdf?: Blob;
}

const ReceiptPage = ({ form, receipt, pdf }: Props) => {
  const { logEvent, renderFeedback } = useIntegration();
  const submissionMethod = useFormDefinitionSubmissionMethod();
  const { currentLanguage, translate } = useLanguage();
  const { status } = useFormActions();
  const navigationType = useNavigationType();

  const logDownloadPdf = () => {
    logEvent?.({
      name: 'last ned',
      data: {
        type: 'soknad',
        tema: form.properties.tema,
        tittel: translate(form.title),
        skjemaId: form.properties.skjemanummer,
        submissionMethod,
        language: currentLanguage,
      },
    });
  };

  if (!receipt || (status === 'submitted' && navigationType === 'POP')) {
    return (
      <>
        <FormHeader form={form} pageTitle={TEXTS.statiske.receipt.title} />
        <div>{translate(TEXTS.statiske.error.alreadySubmitted)}</div>
      </>
    );
  }

  const handleDownloadPdf = pdf
    ? () => {
        downloadBlob(pdf, createApplicationPdfFileName(form.path, receipt.receivedDate));
        logDownloadPdf();
      }
    : undefined;

  const allRequiredDocumentsSubmitted =
    receipt.attachmentsToSendLater.length === 0 && receipt.attachmentsToBeSentByOthers.length === 0;
  const { uxSignalsId, uxSignalsSubmissionTypes } = form.properties;
  const showFeedback =
    renderFeedback &&
    uxSignalsId &&
    submissionMethod &&
    uxSignalsSubmissionTypes?.some((type) => submissionTypesUtils.asMethod(type) === submissionMethod);

  return (
    <>
      <FormHeader form={form} pageTitle={TEXTS.statiske.receipt.title} />
      <VStack gap="space-32" className={styles.root}>
        {allRequiredDocumentsSubmitted && (
          <ReceiptAlert variant="success" heading={translate(TEXTS.statiske.receipt.alertSuccessHeading)}>
            {translate(TEXTS.statiske.receipt.alertSuccessBody)}
          </ReceiptAlert>
        )}

        <ReceiptReceivedDocuments receipt={receipt} onDownload={handleDownloadPdf} />
        <ReceiptPendingDocuments
          heading={translate(TEXTS.statiske.receipt.mustSendLaterHeading)}
          attachments={receipt.attachmentsToSendLater}
        />
        <ReceiptPendingDocuments
          heading={translate(TEXTS.statiske.receipt.sentByOthersHeading)}
          attachments={receipt.attachmentsToBeSentByOthers}
        />

        {!allRequiredDocumentsSubmitted && (
          <ReceiptAlert
            variant="warning"
            heading={translate(TEXTS.statiske.receipt.deadlineWarningHeading, {
              deadline: dateUtils.toLocaleDate(receipt.sendLaterDeadline),
            })}
          >
            <div
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(translate(TEXTS.statiske.receipt.deadlineWarningBody)),
              }}
            />
          </ReceiptAlert>
        )}

        <ReceiptActions />
        {showFeedback && <div className={styles.hideOnPrint}>{renderFeedback(uxSignalsId)}</div>}
        <SkyraSurvey slug={form.properties.skyraSlug} />
      </VStack>
    </>
  );
};

export default ReceiptPage;
