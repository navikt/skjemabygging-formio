import { createSubmissionTypeForm } from './shared';

const subTypesNoneForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types none form',
    formNumber: 'SUBMISSION-TYPES-NONE',
    path: 'submissiontypesnone',
    submissionTypes: [],
    includeAttachmentLink: true,
    innsendingForklaring: 'Her er litt forklaring',
  });

export { subTypesNoneForm };
