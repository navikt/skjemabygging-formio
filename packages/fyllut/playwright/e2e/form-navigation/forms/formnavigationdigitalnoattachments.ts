import { createSubmissionTypeForm } from './shared';

const formNavigationDigitalNoAttachmentsForm = () =>
  createSubmissionTypeForm({
    title: 'Form navigation digital no attachments form',
    formNumber: 'FORM-NAV-DIGITAL-NO-ATTACHMENTS',
    path: 'formnavigationdigitalnoattachments',
    submissionTypes: ['DIGITAL'],
    includeAttachmentPanel: false,
    includeSelfDeclaration: false,
  });

export { formNavigationDigitalNoAttachmentsForm };
