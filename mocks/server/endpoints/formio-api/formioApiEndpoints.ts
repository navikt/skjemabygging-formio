import { type EndpointGroup } from '../endpoint';
import { getForms, getTranslations } from './formioApiHandlers';

const formioApiEndpoints = {
  'formioApi.forms': { method: 'get', path: '/formio-api/form', respond: getForms },
  // fyllut-backend's TranslationsService reads form translations from formio-api.
  'formioApi.translations': { method: 'get', path: '/formio-api/language/submission', respond: getTranslations },
} satisfies EndpointGroup;

export { formioApiEndpoints };
