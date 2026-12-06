import { type Respond, sendJson } from '../endpoint';

const getTranslations: Respond = (req, res, { catalogue }) => {
  const formPath = req.query['data.form'];
  const translations =
    req.query['data.name'] !== 'global' && typeof formPath === 'string'
      ? catalogue.forms.get(formPath)?.translations
      : undefined;
  if (translations) sendJson(res, [translations]);
  else res.status(404).end();
};

export { getTranslations };
