import { Form, Submission, SubmissionMethod } from '@navikt/skjemadigitalisering-shared-domain';
import { useCallback, useMemo, useState } from 'react';
import { useLocation } from 'react-router';
import { FormDefinitionProvider } from '../../context/form-definition/FormDefinitionContext';
import { NologinTokenProvider } from '../../context/nologin-token/NologinTokenContext';
import { useRuntimeServices } from '../../context/runtime-services/RuntimeServicesContext';
import { SubmissionStateProvider } from '../../context/state/SubmissionStateContext';
import FyllutFormActionsProvider from '../context/form-actions/FyllutFormActionsProvider';
import { useIntegration } from '../context/integration/IntegrationContext';
import FormLanguageSelector from '../language/FormLanguageSelector';
import FormLayout from '../layout/FormLayout';
import { resolveDefaultSubmissionMethod } from '../submission-method/submissionMethodResolution';
import SubmissionMethodSelection from '../submission-method/SubmissionMethodSelection';
import FyllutValidationProvider from '../validation/FyllutValidationProvider';
import FormRouter from './FormRouter';
import FyllutAttachmentProvider from './FyllutAttachmentProvider';
import { prepareInitialSubmission } from './prepareInitialSubmission';

interface Props {
  form: Form;
  initialSubmission?: Submission;
  initialInnsendingsId?: string;
  initialPagesWithErrors?: string[];
  requestedSubmissionMethod?: SubmissionMethod;
  currentLanguage: string;
}

const FyllutFormFlow = ({
  form,
  initialSubmission,
  initialInnsendingsId,
  initialPagesWithErrors,
  requestedSubmissionMethod,
  currentLanguage,
}: Props) => {
  const { search } = useLocation();
  const { sessions } = useRuntimeServices();
  const { logEvent } = useIntegration();
  const [receiptPdf, setReceiptPdf] = useState<Blob>();
  const hydratedInitialSubmission = useMemo(
    () =>
      prepareInitialSubmission(
        form,
        initialSubmission,
        currentLanguage,
        requestedSubmissionMethod ?? resolveDefaultSubmissionMethod(form.properties.submissionTypes),
      ),
    [currentLanguage, form, initialSubmission, requestedSubmissionMethod],
  );
  const defaultSubmissionMethod = resolveDefaultSubmissionMethod(form.properties.submissionTypes);
  const submissionMethodFromUrl = new URLSearchParams(search).has('sub') ? requestedSubmissionMethod : undefined;
  const submissionMethod = submissionMethodFromUrl ?? defaultSubmissionMethod;
  const shouldRenderFormFlow = submissionMethod !== undefined || (form.properties.submissionTypes?.length ?? 0) === 0;
  const sessionExpiredPath = `/sesjon-utlopt?form_path=${form.path}&form_number=${form.properties.skjemanummer}`;
  const handleSessionExpired = useCallback(() => {
    void logEvent?.({
      name: 'sesjon utløpt',
      data: {
        skjemaId: form.properties.skjemanummer,
        skjemanavn: form.title,
        tema: form.properties.tema,
        submissionMethod,
      },
    });
  }, [form.properties.skjemanummer, form.properties.tema, form.title, logEvent, submissionMethod]);

  return (
    <SubmissionStateProvider initialSubmission={hydratedInitialSubmission}>
      <FormDefinitionProvider form={form} submissionMethod={submissionMethod}>
        <NologinTokenProvider
          sessions={sessions}
          sessionExpiredPath={sessionExpiredPath}
          onSessionExpired={handleSessionExpired}
        >
          <FyllutValidationProvider initialPagesWithErrors={initialPagesWithErrors}>
            <FyllutAttachmentProvider>
              <FyllutFormActionsProvider
                form={form}
                initialInnsendingsId={initialInnsendingsId}
                setReceiptPdf={setReceiptPdf}
              >
                <FormLayout>
                  <FormLanguageSelector />
                  {shouldRenderFormFlow ? (
                    <FormRouter form={form} receiptPdf={receiptPdf} />
                  ) : (
                    <SubmissionMethodSelection form={form} />
                  )}
                </FormLayout>
              </FyllutFormActionsProvider>
            </FyllutAttachmentProvider>
          </FyllutValidationProvider>
        </NologinTokenProvider>
      </FormDefinitionProvider>
    </SubmissionStateProvider>
  );
};

export default FyllutFormFlow;
