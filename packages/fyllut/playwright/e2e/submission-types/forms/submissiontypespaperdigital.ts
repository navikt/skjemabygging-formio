import { createSubmissionTypeForm } from './shared';

const subTypesPaperDigitalForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper and digital form',
    formNumber: 'SUBMISSION-TYPES-PAPER-DIGITAL',
    path: 'submissiontypespaperdigital',
    submissionTypes: ['PAPER', 'DIGITAL'],
  });

export { subTypesPaperDigitalForm };
