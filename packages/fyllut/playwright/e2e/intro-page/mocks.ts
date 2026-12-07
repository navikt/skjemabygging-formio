import { defineSpecMocks } from '@mocks/builders';
import { getMockTranslationsFromForm } from '@mocks/builders/form';
import {
  introPageDigitalNoLoginDeadlineForm,
  introPageMultipleSubTypesForm,
  introPageOnlyPaperNoCoverPageForm,
  introPagePaperForm,
  introPagePaperNoCoverPageStaticPdfForm,
} from './form';

const paperForm = introPagePaperForm();
const onlyPaperNoCoverPageForm = introPageOnlyPaperNoCoverPageForm();
const multipleSubTypesForm = introPageMultipleSubTypesForm();
const paperNoCoverPageStaticPdfForm = introPagePaperNoCoverPageStaticPdfForm();

export default defineSpecMocks({
  forms: [
    { form: paperForm, translations: getMockTranslationsFromForm(paperForm) },
    { form: introPageDigitalNoLoginDeadlineForm() },
    { form: onlyPaperNoCoverPageForm, translations: getMockTranslationsFromForm(onlyPaperNoCoverPageForm) },
    { form: multipleSubTypesForm, translations: getMockTranslationsFromForm(multipleSubTypesForm) },
    {
      form: paperNoCoverPageStaticPdfForm,
      translations: getMockTranslationsFromForm(paperNoCoverPageStaticPdfForm),
    },
  ],
});
