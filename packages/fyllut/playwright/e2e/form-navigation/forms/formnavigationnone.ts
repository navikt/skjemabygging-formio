import { createSubmissionTypeForm } from './shared';

const formNavigationNoneForm = () =>
  createSubmissionTypeForm({
    title: 'Submission Type: None',
    formNumber: 'stnone',
    path: 'formnavigationnone',
    submissionTypes: [],
    includeSelfDeclaration: false,
    includeAttachmentLink: true,
    innsendingForklaring: 'Her er litt forklaring',
  });

export { formNavigationNoneForm };
