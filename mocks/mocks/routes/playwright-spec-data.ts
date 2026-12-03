import { loadSpecData } from '../playwright/registry';
import { toFormsApiTranslations } from '../utils/formsApiTranslations';
import { compareBodyMiddleware } from '../utils/testCaseUtils';
import { convertToInnsendingApiResponse } from './innsending-api';
import { coverPageSuccess } from './skjemabygging-proxy';

// The mock server must not start with mock data that two owners claim.
try {
  loadSpecData();
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

// These routes come first in the collection. Each answers only for keys that a
// folder in mocks/mocks/playwright owns and passes other requests on to the
// shared routes, so Cypress and other tests get the same responses as before.
const sendJson = (res: any, body: unknown) => {
  res.status(200);
  res.contentType('application/json; charset=UTF-8');
  res.send(body);
};

const specDataRoute = (id: string, url: string, method: string, middleware: (req, res, next) => unknown) => ({
  id,
  url,
  method,
  variants: [{ id: 'default', type: 'middleware', options: { middleware } }],
});

export default [
  specDataRoute('spec-data-get-form', '/forms-api/v1/forms/:formPath', 'GET', (req, res, next) => {
    const specForm = loadSpecData().findForm(req.params.formPath);
    if (!specForm) return next();
    sendJson(res, specForm.form);
  }),
  specDataRoute(
    'spec-data-get-form-translations',
    '/forms-api/v1/forms/:formPath/translations',
    'GET',
    (req, res, next) => {
      const specForm = loadSpecData().findForm(req.params.formPath);
      if (!specForm) return next();
      sendJson(res, toFormsApiTranslations(specForm.translations));
    },
  ),
  // With mocks enabled, fyllut-backend reads form translations from formio-api.
  specDataRoute('spec-data-get-formio-translations', '/formio-api/language/submission', 'GET', (req, res, next) => {
    const specForm = loadSpecData().findForm(req.query['data.form']);
    if (!specForm?.translations) return next();
    sendJson(res, [specForm.translations]);
  }),
  specDataRoute('spec-data-get-soknad', '/send-inn/fyllUt/v1/soknad/:innsendingsId', 'GET', (req, res, next) => {
    const draft = loadSpecData().findDraft(req.params.innsendingsId);
    if (!draft) return next();
    sendJson(res, convertToInnsendingApiResponse(draft));
  }),
  specDataRoute('spec-data-foersteside', '/skjemabygging-proxy/foersteside', 'POST', (req, res, next) => {
    const coverPageBody = loadSpecData().findCoverPageBody(req.body?.navSkjemaId);
    if (!coverPageBody) return next();
    return compareBodyMiddleware(coverPageBody.body, coverPageBody.excludeKeys, coverPageSuccess)(req, res, next);
  }),
];
