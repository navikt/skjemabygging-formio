import { getMockTranslationsFromForm } from '../../../../form-builder/shared/utils';
import { createStaticPdfForm } from './staticPdfForm';

// Has its own form number, so the expected cover page body applies only to the ettersending test.
const staticPdfEttersendingForm = () => createStaticPdfForm('pdfdownloadstaticpdfettersending');

const staticPdfEttersendingTranslations = () => getMockTranslationsFromForm(staticPdfEttersendingForm());

export { staticPdfEttersendingForm, staticPdfEttersendingTranslations };
