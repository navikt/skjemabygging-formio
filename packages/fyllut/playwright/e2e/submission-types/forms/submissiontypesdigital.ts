import { createSubmissionTypeForm } from './shared';

const subTypesDigitalForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types digital form',
    formNumber: 'SUBMISSION-TYPES-DIGITAL',
    path: 'submissiontypesdigital',
    submissionTypes: ['DIGITAL'],
  });

export { subTypesDigitalForm };
