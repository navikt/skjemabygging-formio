import { createSubmissionTypeForm } from './shared';

const subTypesDigitalDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types digital and digital no login form',
    formNumber: 'SUBMISSION-TYPES-DIGITAL-DIGITAL-NOLOGIN',
    path: 'submissiontypesdigitaldigitalnologin',
    submissionTypes: ['DIGITAL', 'DIGITAL_NO_LOGIN'],
  });

export { subTypesDigitalDigitalNoLoginForm };
