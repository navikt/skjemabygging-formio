import { defineSpecMocks } from '@mocks/builders';
import { pdfComponentsForm, pdfComponentsTranslations } from './forms/pdfcomponents';
import { pdfConditionalPageForm, pdfConditionalPageTranslations } from './forms/pdfconditionalpage';
import { pdfPaperForm, pdfPaperTranslations } from './forms/pdfpaper';
import { pdfPaperDigitalForm, pdfPaperDigitalTranslations } from './forms/pdfpaperdigital';

export default defineSpecMocks({
  forms: [
    { form: pdfConditionalPageForm(), translations: pdfConditionalPageTranslations() },
    { form: pdfComponentsForm(), translations: pdfComponentsTranslations() },
    { form: pdfPaperDigitalForm(), translations: pdfPaperDigitalTranslations() },
    { form: pdfPaperForm(), translations: pdfPaperTranslations() },
  ],
});
