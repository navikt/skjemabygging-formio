import { createSubmissionTypeForm } from './shared';

const customDownloadButtonTextForm = () =>
  createSubmissionTypeForm({
    title: 'Custom download button text form',
    formNumber: 'SUBMISSION-TYPES-CUSTOM-DOWNLOAD',
    path: 'submissiontypescustomdownload',
    submissionTypes: ['PAPER'],
    includeAttachmentPanel: false,
    downloadPdfButtonText: 'Last ned fullmaktsskjema',
  });

export { customDownloadButtonTextForm };
