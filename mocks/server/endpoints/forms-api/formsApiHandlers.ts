import { formDefinitions, type Respond, sendJson } from '../endpoint';
import publishedGlobalTranslations from './data/published-global-translations';
import { toFormsApiTranslations } from './formsApiMappers';

const getPublishedGlobalTranslations: Respond = (req, res) =>
  sendJson(res, publishedGlobalTranslations[req.params.languageCode as keyof typeof publishedGlobalTranslations] ?? {});

const getForms: Respond = (_req, res, { state }) => sendJson(res, formDefinitions(state));

const getForm: Respond = (req, res, { state }) => {
  const entry = state.forms.get(String(req.params.formPath));
  if (entry) sendJson(res, entry.form);
  else res.status(404).end();
};

const getFormTranslations: Respond = (req, res, { state }) =>
  sendJson(res, toFormsApiTranslations(state.forms.get(String(req.params.formPath))?.translations));

export { getForm, getForms, getFormTranslations, getPublishedGlobalTranslations };
