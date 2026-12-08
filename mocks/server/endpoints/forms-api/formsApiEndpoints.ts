import { type EndpointGroup, json } from '../endpoint';
import {
  getForm,
  getForms,
  getFormTranslations,
  getGlobalTranslations,
  getPublishedGlobalTranslations,
  getRecipient,
} from './formsApiHandlers';

const v1 = '/forms-api/v1';

const staticPdfs = [
  { languageCode: 'en', fileName: 'en.pdf', createdAt: '2026-02-10T09:00:40.274+01', createdBy: 'John Doe' },
  { languageCode: 'nb', fileName: 'no.pdf', createdAt: '2026-02-10T09:00:22.143+01', createdBy: 'John Doe' },
  { languageCode: 'nn', fileName: 'nn.pdf', createdAt: '2026-02-10T09:00:26.896+01', createdBy: 'John Doe' },
];

const formsApiEndpoints = {
  // To update, copy from https://forms-api.intern.nav.no/v1/global-translations
  'formsApi.globalTranslations': {
    method: 'get',
    path: `${v1}/global-translations`,
    respond: getGlobalTranslations,
  },
  'formsApi.publishedGlobalTranslations': {
    method: 'get',
    path: `${v1}/published-global-translations`,
    respond: getPublishedGlobalTranslations,
  },
  'formsApi.forms': { method: 'get', path: `${v1}/forms`, respond: getForms },
  'formsApi.form': { method: 'get', path: `${v1}/forms/:formPath`, respond: getForm },
  'formsApi.formTranslations': {
    method: 'get',
    path: `${v1}/forms/:formPath/translations`,
    respond: getFormTranslations,
  },
  'formsApi.staticPdfs': { method: 'get', path: `${v1}/forms/:formPath/static-pdfs`, respond: json(staticPdfs) },
  'formsApi.staticPdf': {
    method: 'get',
    path: `${v1}/forms/:formPath/static-pdfs/:languageCode`,
    respond: json({ pdfBase64: 'Zm9yc3Rlc2lkZWJvZHk=' }),
  },
  'formsApi.recipient': { method: 'get', path: `${v1}/recipients/:recipientId`, respond: getRecipient },
} satisfies EndpointGroup;

export { formsApiEndpoints };
