import { createPdfSignatureForm, createPdfSignatureTranslations } from './shared';

const options = {
  title: 'Submission Type: Paper',
  formNumber: 'stpaper',
  path: 'pdfpaper',
  submissionTypes: ['PAPER'] as ['PAPER'],
  includeAttachmentLink: true,
  innsendingForklaring: 'Her er litt forklaring',
  signatureMode: 'omit' as const,
};

const pdfPaperForm = () => createPdfSignatureForm(options);
const pdfPaperTranslations = () => createPdfSignatureTranslations(options);

export { pdfPaperForm, pdfPaperTranslations };
