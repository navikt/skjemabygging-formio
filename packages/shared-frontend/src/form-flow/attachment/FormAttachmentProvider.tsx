import { SubmissionAttachment } from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode, useMemo } from 'react';
import { useLocation } from 'react-router';
import { AttachmentUploadProvider } from '../../context/attachment/AttachmentUploadContext';
import { clearAttachmentFiles, collectStoredAttachments } from '../../context/attachment/attachmentData';
import { standaloneAttachmentsPath } from '../../context/attachment/attachmentSubmission';
import { useFormDefinitionSubmissionMethod } from '../../context/form-definition/FormDefinitionContext';
import { useNologinToken } from '../../context/nologin-token/NologinTokenContext';
import { AttachmentService, SessionService } from '../../context/runtime-services/RuntimeServices';
import { StateStoreProvider, useOptionalFieldStateStore } from '../../context/state/StateContext';
import { useSubmissionActions } from '../../context/state/SubmissionStateContext';

interface Props {
  children: ReactNode;
  attachments: AttachmentService;
  isAuthenticationError: SessionService['isAuthenticationError'];
  onUpload?: (attachment: SubmissionAttachment) => void;
}

const FormAttachmentProvider = ({ children, attachments, isAuthenticationError, onUpload }: Props) => {
  const store = useOptionalFieldStateStore();
  const { getLatestSubmission, setSubmission } = useSubmissionActions();
  const submissionMethod = useFormDefinitionSubmissionMethod();
  const { getNologinToken, handleSessionExpired } = useNologinToken();
  const { search } = useLocation();
  const adaptedStore = useMemo(
    () => ({
      subscribe: store?.subscribe ?? (() => () => undefined),
      getValue: (path: string) =>
        path === standaloneAttachmentsPath ? getLatestSubmission()?.attachments : store?.getValue(path),
      setValue: (path: string, value: unknown) => {
        if (path !== standaloneAttachmentsPath) return store?.setValue(path, value);
        setSubmission((current) => ({ ...(current ?? { data: {} }), attachments: value as SubmissionAttachment[] }));
        return getLatestSubmission();
      },
    }),
    [getLatestSubmission, setSubmission, store],
  );

  return (
    <StateStoreProvider store={adaptedStore}>
      <AttachmentUploadProvider
        host={{
          service: attachments,
          getApplication: async () =>
            submissionMethod === 'digitalnologin'
              ? { type: 'noLogin', token: await getNologinToken() }
              : { type: 'draft', id: new URLSearchParams(search).get('innsendingsId') ?? undefined },
          isAuthenticationError,
          handleSessionExpired,
          getAllAttachments: () => collectStoredAttachments(getLatestSubmission()),
          clearFiles: () =>
            setSubmission((current) =>
              current
                ? {
                    ...current,
                    data: clearAttachmentFiles(current.data),
                    attachments: clearAttachmentFiles(current.attachments),
                  }
                : current,
            ),
          onUpload,
        }}
      >
        {children}
      </AttachmentUploadProvider>
    </StateStoreProvider>
  );
};

export { FormAttachmentProvider };
export type { Props as FormAttachmentProviderProps };
