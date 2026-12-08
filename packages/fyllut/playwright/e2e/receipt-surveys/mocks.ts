import { defineSpecMocks } from '@mocks/builders';
import { receiptSurveysNoLoginForm, receiptSurveysNoLoginTranslations } from './forms/receiptsurveysnologin';
import { skyraSurveyForm, skyraSurveyTranslations } from './forms/receiptsurveysskyra';
import { skyraSurveyNoSlugForm, skyraSurveyNoSlugTranslations } from './forms/receiptsurveysskyranoslug';

export default defineSpecMocks({
  forms: [
    { form: skyraSurveyForm(), translations: skyraSurveyTranslations() },
    { form: skyraSurveyNoSlugForm(), translations: skyraSurveyNoSlugTranslations() },
    { form: receiptSurveysNoLoginForm(), translations: receiptSurveysNoLoginTranslations() },
  ],
});
