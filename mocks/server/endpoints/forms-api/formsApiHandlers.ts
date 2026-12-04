import publishedGlobalTranslations from '../../../mocks/data/forms-api/published-global-translations';
import { formDefinitions, type Respond, sendJson } from '../endpoint';
import { toFormsApiTranslations } from './formsApiMappers';

const getPublishedGlobalTranslations: Respond = (req, res) =>
  sendJson(res, publishedGlobalTranslations[req.params.languageCode as keyof typeof publishedGlobalTranslations] ?? {});

const getForms: Respond = (_req, res, { catalogue }) => sendJson(res, formDefinitions(catalogue));

const getForm: Respond = (req, res, { catalogue }) => {
  const entry = catalogue.forms.get(String(req.params.formPath));
  if (entry) sendJson(res, entry.form);
  else res.status(404).end();
};

const getFormTranslations: Respond = (req, res, { catalogue }) =>
  sendJson(res, toFormsApiTranslations(catalogue.forms.get(String(req.params.formPath))?.translations));

export { getForm, getForms, getFormTranslations, getPublishedGlobalTranslations };
