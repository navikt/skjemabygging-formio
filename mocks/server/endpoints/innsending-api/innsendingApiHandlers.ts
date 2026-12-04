import multer from 'multer';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { v4 as uuidv4 } from 'uuid';
import activitiesMultiple from '../../../mocks/data/innsending-api/activities/activities-multiple.json';
import activities from '../../../mocks/data/innsending-api/activities/activities.json';
import type { MockDraft } from '../../types';
import { notFound, type Respond, sendJson } from '../endpoint';
import { fromApplicationRequest, toApplicationResponse, toSubmittedResponse } from './innsendingApiMappers';

const miniPdf = readFileSync(resolve(__dirname, '../../../mocks/data/innsending-api/files/mini.pdf'));

const createDraft: Respond = (req, res, { state }) => {
  const draft = fromApplicationRequest(req.body, uuidv4());
  state.drafts.set(draft.innsendingsId, draft);
  sendJson(res, toApplicationResponse(draft));
};

const updateDraft: Respond = (req, res, { state }) => {
  const draft: MockDraft = {
    ...fromApplicationRequest(req.body, String(req.params.innsendingsId)),
    endretDato: '2023-10-10T10:02:00.328667+02:00',
  };
  state.drafts.set(draft.innsendingsId, draft);
  sendJson(res, toApplicationResponse(draft));
};

const getDraft: Respond = (req, res, { catalogue, state }) => {
  const innsendingsId = String(req.params.innsendingsId);
  const draft = state.drafts.get(innsendingsId) ?? catalogue.drafts.get(innsendingsId)?.draft;
  if (draft) sendJson(res, toApplicationResponse(draft));
  else notFound(res, `Fant ikke søknad med innsendingsid ${innsendingsId}`);
};

const completeDraft: Respond = (req, res) =>
  res.redirect(302, `${req.protocol}://${req.get('host')}/send-inn-frontend`);

const uploadFileMiddleware = [multer().single('file')];

const uploadFile: Respond = (req, res) =>
  sendJson(res, { id: uuidv4(), name: req.file?.originalname ?? 'test.txt', size: req.file?.size ?? 40000 }, 201);

const downloadFile: Respond = (req, res) => {
  res.status(200);
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.fileId}.txt"`);
  res.send(miniPdf);
};

/** The multiple variant includes saksinformasjon, which daglig reise needs. */
const getActivities: Respond = (req, res) =>
  sendJson(res, req.query.dagligreise === 'true' ? activitiesMultiple : activities);

const submitApplication: Respond = (req, res) =>
  sendJson(res, toSubmittedResponse(req.body, String(req.params.innsendingsId)));

export {
  completeDraft,
  createDraft,
  downloadFile,
  getActivities,
  getDraft,
  submitApplication,
  updateDraft,
  uploadFile,
  uploadFileMiddleware,
};
