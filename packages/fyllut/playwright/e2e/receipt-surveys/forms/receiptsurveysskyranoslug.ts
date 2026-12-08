import { getMockTranslationsFromForm } from '@mocks/builders/form';
import { createDigitalSurveyBaseForm } from './shared';

const skyraSurveyNoSlugForm = () =>
  createDigitalSurveyBaseForm(
    'receiptsurveysskyranoslug',
    'RECEIPT-SURVEYS-SKYRA-NO-SLUG',
    'Skyra survey form without slug',
  );

const skyraSurveyNoSlugTranslations = () => getMockTranslationsFromForm(skyraSurveyNoSlugForm());

export { skyraSurveyNoSlugForm, skyraSurveyNoSlugTranslations };
