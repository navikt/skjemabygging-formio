import { getMockTranslationsFromForm } from '@mocks/builders/form';
import { createDigitalSurveyBaseForm } from './shared';

const skyraSurveyForm = () => {
  const base = createDigitalSurveyBaseForm('receiptsurveysskyra', 'RECEIPT-SURVEYS-SKYRA', 'Skyra survey form');
  return { ...base, properties: { ...base.properties, skyraSlug: SKYRA_SURVEY_SLUG } };
};

const skyraSurveyTranslations = () => getMockTranslationsFromForm(skyraSurveyForm());

const SKYRA_SURVEY_SLUG = 'fyllut-playwright-survey';

export { SKYRA_SURVEY_SLUG, skyraSurveyForm, skyraSurveyTranslations };
