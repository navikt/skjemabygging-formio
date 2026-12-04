import { formDefinitions, type Respond, sendJson } from '../endpoint';

const getForms: Respond = (req, res, { catalogue }) => {
  const formPath = req.query.path;
  if (typeof formPath !== 'string') {
    sendJson(res, formDefinitions(catalogue));
    return;
  }
  const entry = catalogue.forms.get(formPath);
  if (!entry) res.status(404).end();
  else sendJson(res, req.query.single ? entry.form : [entry.form]);
};

const getTranslations: Respond = (req, res, { catalogue }) => {
  const formPath = req.query['data.form'];
  const translations =
    req.query['data.name'] !== 'global' && typeof formPath === 'string'
      ? catalogue.forms.get(formPath)?.translations
      : undefined;
  if (translations) sendJson(res, [translations]);
  else res.status(404).end();
};

export { getForms, getTranslations };
