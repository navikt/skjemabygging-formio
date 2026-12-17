import { getNavId, navFormUtils, SubmissionAttachment, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode, useCallback } from 'react';
import {
  useFormDefinitionForm,
  useFormDefinitionSubmissionMethod,
} from '../../context/form-definition/FormDefinitionContext';
import { useLanguage } from '../../context/language/LanguageContext';
import { useRuntimeServices } from '../../context/runtime-services/RuntimeServicesContext';
import { FormAttachmentProvider } from '../../form-flow/attachment/FormAttachmentProvider';
import { useIntegration } from '../context/integration/IntegrationContext';

const FyllutAttachmentProvider = ({ children }: { children: ReactNode }) => {
  const { attachments, sessions } = useRuntimeServices();
  const submissionMethod = useFormDefinitionSubmissionMethod();
  const form = useFormDefinitionForm();
  const { logEvent } = useIntegration();
  const { translate } = useLanguage();

  const handleUpload = useCallback(
    (attachment: SubmissionAttachment) => {
      void logEvent?.({
        name: 'last opp',
        data: {
          type: 'vedlegg',
          skjemaId: form.properties.skjemanummer,
          tema: form.properties.tema,
          attachmentId: attachment.attachmentId,
          submissionMethod,
          tittel: translate(
            attachment.type === 'personal-id'
              ? TEXTS.statiske.uploadId.label
              : (navFormUtils
                  .flattenComponents(form.components)
                  .find((component) => (getNavId(component) ?? component.key) === attachment.navId)?.label ??
                  attachment.navId),
          ),
        },
      });
    },
    [form.components, form.properties.skjemanummer, form.properties.tema, logEvent, submissionMethod, translate],
  );

  return (
    <FormAttachmentProvider
      attachments={attachments}
      isAuthenticationError={sessions.isAuthenticationError}
      onUpload={handleUpload}
    >
      {children}
    </FormAttachmentProvider>
  );
};

export default FyllutAttachmentProvider;
