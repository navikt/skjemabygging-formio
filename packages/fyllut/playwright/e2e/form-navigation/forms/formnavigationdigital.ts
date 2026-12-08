import { createSubmissionTypeForm } from './shared';

const formNavigationDigitalForm = () =>
  createSubmissionTypeForm({
    title: 'Form navigation digital form',
    formNumber: 'FORM-NAV-DIGITAL',
    path: 'formnavigationdigital',
    submissionTypes: ['DIGITAL'],
    includeSelfDeclaration: false,
  });

export { formNavigationDigitalForm };
