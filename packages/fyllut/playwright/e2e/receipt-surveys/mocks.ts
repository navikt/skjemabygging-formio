import { defineSpecMocks } from '@mocks/builders';
import {
  receiptSurveysNoLoginForm,
  receiptSurveysNoLoginTranslations,
  skyraSurveyForm,
  skyraSurveyNoSlugForm,
  skyraSurveyNoSlugTranslations,
  skyraSurveyTranslations,
} from './form';

export default defineSpecMocks({
  forms: [
    { form: skyraSurveyForm(), translations: skyraSurveyTranslations() },
    { form: skyraSurveyNoSlugForm(), translations: skyraSurveyNoSlugTranslations() },
    { form: receiptSurveysNoLoginForm(), translations: receiptSurveysNoLoginTranslations() },
  ],
});
