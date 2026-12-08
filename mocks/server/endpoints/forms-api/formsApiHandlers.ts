import { formDefinitions, type Respond, sendJson } from '../endpoint';
import globalTranslations from './data/global-translations.json';
import publishedGlobalTranslations from './data/published-global-translations';
import { toFormsApiTranslations } from './formsApiMappers';

const sendinnGlobalTranslations = Object.keys(publishedGlobalTranslations.en).map((key) => ({
  key,
  nb: key,
  nn: publishedGlobalTranslations.nn[key],
  en: publishedGlobalTranslations.en[key],
}));
const sendinnKeys = new Set(sendinnGlobalTranslations.map(({ key }) => key));
const latestGlobalTranslations = [
  ...globalTranslations.filter(({ key }) => !sendinnKeys.has(key)),
  ...sendinnGlobalTranslations,
];

const getGlobalTranslations: Respond = (_req, res) => sendJson(res, latestGlobalTranslations);

const getPublishedGlobalTranslations: Respond = (req, res) => {
  const languageCodes = String(req.query.languageCodes ?? '')
    .split(',')
    .filter(Boolean);
  sendJson(res, {
    publishedAt: '2026-01-01T00:00:00.000+01:00',
    publishedBy: 'Mock',
    translations: Object.fromEntries(
      languageCodes.map((languageCode) => [languageCode, publishedGlobalTranslations[languageCode] ?? {}]),
    ),
  });
};

const getForms: Respond = (_req, res, { state }) => sendJson(res, formDefinitions(state));

const getForm: Respond = (req, res, { state }) => {
  const entry = state.forms.get(String(req.params.formPath));
  if (entry) sendJson(res, entry.form);
  else res.status(404).end();
};

const getFormTranslations: Respond = (req, res, { state }) =>
  sendJson(res, toFormsApiTranslations(state.forms.get(String(req.params.formPath))?.translations));

const getRecipient: Respond = (req, res) =>
  sendJson(res, {
    recipientId: String(req.params.recipientId),
    name: 'Nav Familie- og pensjonsytelser',
    poBoxAddress: 'Postboks 6600 Etterstad',
    postalCode: '0607',
    postalName: 'Oslo',
  });

export { getForm, getForms, getFormTranslations, getGlobalTranslations, getPublishedGlobalTranslations, getRecipient };
