import { defineSpecMocks } from '@mocks/builders';
import { staticPdfForm, staticPdfTranslations } from './forms/pdfstatic';

export default defineSpecMocks({
  forms: [{ form: staticPdfForm(), translations: staticPdfTranslations() }],
});
