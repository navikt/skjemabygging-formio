import { createSubmissionTypeForm } from './shared';

const formNavigationDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Form navigation digital no login form',
    formNumber: 'FORM-NAV-DIGITAL-NO-LOGIN',
    path: 'formnavigationdigitalnologin',
    submissionTypes: ['DIGITAL_NO_LOGIN'],
    includeSelfDeclaration: false,
    includeYourInformation: true,
  });

export { formNavigationDigitalNoLoginForm };
