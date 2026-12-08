import { createSubmissionTypeForm } from './shared';

const subTypesDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types digital no login form',
    formNumber: 'SUBMISSION-TYPES-DIGITAL-NO-LOGIN',
    path: 'submissiontypesdigitalnologin',
    submissionTypes: ['DIGITAL_NO_LOGIN'],
  });

export { subTypesDigitalNoLoginForm };
