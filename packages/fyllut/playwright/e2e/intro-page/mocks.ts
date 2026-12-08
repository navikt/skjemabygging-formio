import { defineSpecMocks } from '@mocks/builders';
import { getMockTranslationsFromForm } from '@mocks/builders/form';
import { introPageDigitalNoLoginDeadlineForm } from './forms/intropagedigitalnologindeadline';

import { introPageMultipleSubTypesForm } from './forms/intropagemultiplesubtypes';

import { introPageOnlyPaperNoCoverPageForm } from './forms/intropageonlypapernocoverpage';

import { introPagePaperForm } from './forms/intropagepaper';

import { introPagePaperNoCoverPageStaticPdfForm } from './forms/intropagepapernocoverpagestaticpdf';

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
