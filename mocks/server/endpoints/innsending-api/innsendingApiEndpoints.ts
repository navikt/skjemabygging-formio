import activeTasks from '../../../mocks/data/innsending-api/active-tasks/mellomlagringOgEttersending.json';
import prefillData from '../../../mocks/data/innsending-api/prefill-data/prefill-data.json';
import { type EndpointGroup, json, noContent } from '../endpoint';
import {
  completeDraft,
  createDraft,
  downloadFile,
  getActivities,
  getDraft,
  submitApplication,
  updateDraft,
  uploadFile,
  uploadFileMiddleware,
} from './innsendingApiHandlers';

const fyllUt = '/send-inn/fyllUt/v1';
const digital = '/send-inn/v1/application-digital/:innsendingsId';
const nologin = '/send-inn/v1/application-nologin/:innsendingsId';

const innsendingApiEndpoints = {
  'innsending.activeTasks': { method: 'get', path: '/send-inn/frontend/v1/skjema/*rest', respond: json(activeTasks) },
  'innsending.createDraft': { method: 'post', path: `${fyllUt}/soknad`, respond: createDraft },
  'innsending.updateDraft': { method: 'put', path: `${fyllUt}/soknad/:innsendingsId`, respond: updateDraft },
  'innsending.getDraft': { method: 'get', path: `${fyllUt}/soknad/:innsendingsId`, respond: getDraft },
  'innsending.completeDraft': { method: 'put', path: `${fyllUt}/utfyltsoknad/:innsendingsId`, respond: completeDraft },
  'innsending.prefillData': { method: 'get', path: `${fyllUt}/prefill-data`, respond: json(prefillData) },
  'innsending.activities': { method: 'get', path: `${fyllUt}/aktiviteter`, respond: getActivities },
  'innsending.mergeFiles': {
    method: 'post',
    path: `${fyllUt}/merge-filer`,
    respond: json({ mergedFile: 'bWVyZ2VkRmlsZWJvZHk=' }),
  },
  'innsending.uploadFile': {
    method: 'post',
    path: [`${nologin}/attachments/:attachmentId`, `${digital}/attachments/:attachmentId`],
    middleware: uploadFileMiddleware,
    respond: uploadFile,
  },
  'innsending.downloadFile': {
    method: 'get',
    path: `${digital}/attachments/:attachmentId/:fileId`,
    respond: downloadFile,
  },
  'innsending.deleteAttachmentFiles': {
    method: 'delete',
    path: `${nologin}/attachments/:attachmentId`,
    respond: noContent,
  },
  'innsending.deleteFile': {
    method: 'delete',
    path: `${nologin}/attachments/:attachmentId/:fileId`,
    respond: noContent,
  },
  'innsending.deleteDigitalApplication': { method: 'delete', path: digital, respond: noContent },
  'innsending.deleteNologinApplication': { method: 'delete', path: nologin, respond: noContent },
  'innsending.submitDigital': { method: 'post', path: digital, respond: submitApplication },
  'innsending.submitNologin': { method: 'post', path: nologin, respond: submitApplication },
} satisfies EndpointGroup;

export { innsendingApiEndpoints };
