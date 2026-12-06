import { type EndpointGroup } from '../endpoint';
import { getTranslations } from './formioApiHandlers';

const formioApiEndpoints = {
  // fyllut-backend's TranslationsService reads form translations from formio-api.
  'formioApi.translations': { method: 'get', path: '/formio-api/language/submission', respond: getTranslations },
} satisfies EndpointGroup;

export { formioApiEndpoints };
