import type { SpecData } from '../../../types';
import ettersendingCoverPageBody from './ettersending-cover-page-body.json';
import { staticPdfEttersendingForm, staticPdfEttersendingTranslations } from './staticPdfEttersendingForm';
import { staticPdfForm, staticPdfTranslations } from './staticPdfForm';

const specData: SpecData = {
  forms: [
    { form: staticPdfForm(), translations: staticPdfTranslations() },
    { form: staticPdfEttersendingForm(), translations: staticPdfEttersendingTranslations() },
  ],
  coverPageBodies: [{ body: ettersendingCoverPageBody }],
};

export default specData;
