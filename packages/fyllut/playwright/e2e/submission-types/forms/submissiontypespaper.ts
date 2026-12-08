import { createSubmissionTypeForm } from './shared';

const subTypesPaperForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper form',
    formNumber: 'SUBMISSION-TYPES-PAPER',
    path: 'submissiontypespaper',
    submissionTypes: ['PAPER'],
    includeAttachmentLink: true,
    innsendingForklaring: 'Her er litt forklaring',
  });

export { subTypesPaperForm };
