import { createSubmissionTypeForm } from './shared';

const subTypesPaperDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper digital and digital no login form',
    formNumber: 'SUBMISSION-TYPES-PAPER-DIGITAL-NOLOGIN',
    path: 'submissiontypespaperdigitalnologin',
    submissionTypes: ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'],
  });

export { subTypesPaperDigitalNoLoginForm };
