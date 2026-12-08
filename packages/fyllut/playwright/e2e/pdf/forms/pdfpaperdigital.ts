import { createPdfSignatureForm, createPdfSignatureTranslations } from './shared';

const options = {
  title: 'Submission Type: Paper & Digital',
  formNumber: 'st-paper-digital',
  path: 'pdfpaperdigital',
  submissionTypes: ['PAPER', 'DIGITAL'] as ['PAPER', 'DIGITAL'],
  signatureMode: 'default-empty' as const,
};

const pdfPaperDigitalForm = () => createPdfSignatureForm(options);
const pdfPaperDigitalTranslations = () => createPdfSignatureTranslations(options);

export { pdfPaperDigitalForm, pdfPaperDigitalTranslations };
