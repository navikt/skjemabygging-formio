import { createSubmissionTypeForm } from './shared';

const subTypesPaperNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper and digital no login form',
    formNumber: 'SUBMISSION-TYPES-PAPER-NOLOGIN',
    path: 'submissiontypespapernologin',
    submissionTypes: ['PAPER', 'DIGITAL_NO_LOGIN'],
  });

export { subTypesPaperNoLoginForm };
