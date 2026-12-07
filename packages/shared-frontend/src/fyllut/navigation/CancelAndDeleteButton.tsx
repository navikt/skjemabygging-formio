import { Button } from '@navikt/ds-react';
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { useState } from 'react';
import { useLocation } from 'react-router';
import { useApplication } from '../../context/application/ApplicationContext';
import { useAttachmentUpload } from '../../context/attachment/AttachmentUploadContext';
import { useFormDefinitionSubmissionMethod } from '../../context/form-definition/FormDefinitionContext';
import { useLanguage } from '../../context/language/LanguageContext';
import { useRuntimeServices } from '../../context/runtime-services/RuntimeServicesContext';
import { useSubmissionActions } from '../../context/state/SubmissionStateContext';
import { useFormActions } from '../context/form-actions/FormActionsContext';
import { formatDraftLogMessage, getDraftFailureMetadata, shouldLogDraftFailure } from '../draft/draftFailureUtils';
import ConfirmationModal from './ConfirmationModal';
import { getExitUrl } from './navUrls';

interface Props {
  exitOnly?: boolean;
}

const CancelAndDeleteButton = ({ exitOnly = false }: Props) => {
  const { applications } = useRuntimeServices();
  const { logger } = useApplication();
  const submissionMethod = useFormDefinitionSubmissionMethod();
  const { translate } = useLanguage();
  const { search } = useLocation();
  const { setSubmission } = useSubmissionActions();
  const { status } = useFormActions();
  const { handleDeleteAllFiles } = useAttachmentUpload();
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string>();
  const exitUrl = getExitUrl(window.location.href);
  const innsendingsId = new URLSearchParams(search).get('innsendingsId');
  const isSubmitting = status === 'submitting';

  const handleCancel = async () => {
    if (isSubmitting) return false;

    if (submissionMethod === 'digital' && innsendingsId) {
      await applications.deleteDraft(innsendingsId);
    } else if (submissionMethod === 'digitalnologin') {
      await handleDeleteAllFiles();
    }

    setSubmission(undefined);
    setCancelModalOpen(false);
  };

  const handleCancelError = (error: unknown) => {
    setDeleteError(TEXTS.statiske.mellomlagringError.delete.message);
    if (shouldLogDraftFailure(error)) {
      logger?.error?.(
        formatDraftLogMessage(innsendingsId, 'Failed to delete draft'),
        getDraftFailureMetadata('delete', error),
      );
    }
  };

  const handleExit = () => {
    setSubmission(undefined);
  };

  return (
    <>
      <Button
        variant="tertiary"
        disabled={!exitOnly && isSubmitting}
        onClick={() => {
          setDeleteError(undefined);
          setCancelModalOpen(true);
        }}
      >
        {translate(exitOnly ? TEXTS.grensesnitt.navigation.exit : TEXTS.grensesnitt.navigation.cancelAndDelete)}
      </Button>
      <ConfirmationModal
        open={cancelModalOpen}
        onClose={() => {
          setDeleteError(undefined);
          setCancelModalOpen(false);
        }}
        onConfirm={exitOnly ? handleExit : handleCancel}
        onConfirmError={exitOnly ? undefined : handleCancelError}
        confirmType="danger"
        error={deleteError}
        texts={
          exitOnly
            ? TEXTS.grensesnitt.confirmCancelPrompt
            : submissionMethod === 'digital'
              ? TEXTS.grensesnitt.confirmDeletePrompt
              : TEXTS.grensesnitt.confirmDiscardPrompt
        }
        exitUrl={exitUrl}
      />
    </>
  );
};

export default CancelAndDeleteButton;
