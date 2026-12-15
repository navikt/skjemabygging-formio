import multer from 'multer';
import { readFileSync } from 'node:fs';
import { v4 as uuidv4 } from 'uuid';
import activitiesMultiple from '../../server/endpoints/innsending-api/data/activities-multiple.json';
import activities from '../../server/endpoints/innsending-api/data/activities.json';
import paabegyntMellomlagringOgInnsendt from '../../server/endpoints/innsending-api/data/mellomlagringOgEttersending.json';
import paabegyntInnsendt from '../data/innsending-api/active-tasks/ettersending.json';
import paabegyntMellomlagring from '../data/innsending-api/active-tasks/mellomlagring.json';
import activitesFuture from '../data/innsending-api/activities/activities-future.json';
import mellomlagringActivitiesPrefilledMaalgruppe from '../data/innsending-api/activities/mellomlagring-activities-prefilled-maalgruppe.json';
import mellomlagringActivities from '../data/innsending-api/activities/mellomlagring-activities.json';
import mellomlagringCheckbox from '../data/innsending-api/checkbox/mellomlagring-checkbox.json';
import mellomlagringDrivingListNoDates from '../data/innsending-api/driving-list/mellomlagring-driving-list-no-dates.json';
import mellomlagringDrivingList from '../data/innsending-api/driving-list/mellomlagring-driving-list.json';
import container123Complete from '../data/innsending-api/mellomlagring/container123/complete.json';
import containerDatagrid123Complete from '../data/innsending-api/mellomlagring/containerDatagrid123/complete.json';
import formSelectSoknadCompleteV1 from '../data/innsending-api/mellomlagring/form-select/saved-complete-v1.json';
import formSelectSoknadInvalidCountryV1 from '../data/innsending-api/mellomlagring/form-select/saved-invalid-country-v1.json';
import formSelectSoknadInvalidInstrumentV1 from '../data/innsending-api/mellomlagring/form-select/saved-invalid-instrument-v2.json';
import formSelectSoknadPartialV1 from '../data/innsending-api/mellomlagring/form-select/saved-partial-v1.json';
import mellomlagringValid1 from '../data/innsending-api/mellomlagring/getTestMellomlagring-valid-1.json';
import mellomlagringValid2 from '../data/innsending-api/mellomlagring/getTestMellomlagring-valid-2.json';
import mellomlagringValidExtraValues from '../data/innsending-api/mellomlagring/getTestMellomlagring-valid-extra-values.json';
import mellomlagringNestedValuesForeignBusiness from '../data/innsending-api/mellomlagring/mellomlagring-nested-values-foreign-business.json';
import mellomlagringNestedValuesNorwegianBusiness from '../data/innsending-api/mellomlagring/mellomlagring-nested-values-norwegian-business.json';
import nav083591soknadComplete from '../data/innsending-api/mellomlagring/nav083591/complete.json';
import nav083501IncompleteDraft from '../data/innsending-api/mellomlagring/nav083591/incomplete';
import responseWithInnsendingsId from '../data/innsending-api/mellomlagring/responseWithInnsendingsId.json';
import stdigital from '../data/innsending-api/mellomlagring/stdigital.json';
import yourInformationCreatedWithoutPersonData from '../data/innsending-api/mellomlagring/your-information/created-without-person-data.json';
import yourInformationResumedWithIdentity from '../data/innsending-api/mellomlagring/your-information/resumed-with-identity.json';
import mellomlagringMonthPicker from '../data/innsending-api/month-picker/mellomlagring-month-picker.json';
import prefillDataNames from '../data/innsending-api/prefill-data/prefill-data-names.json';
import prefillDataUsa from '../data/innsending-api/prefill-data/prefill-data-usa.json';
import prefillData from '../data/innsending-api/prefill-data/prefill-data.json';
import mellomlagringRadio from '../data/innsending-api/radio/mellomlagring-radio.json';
import mellomlagringSelectBoxes from '../data/innsending-api/select-boxes/mellomlagring-select-boxes.json';
import tc01 from '../data/test-cases/tc01-innsending-nologin-soknad-body.json';
import tc02 from '../data/test-cases/tc02-innsending-nologin-soknad-body.json';
import tc05 from '../data/test-cases/tc05-innsending-nologin-soknad-body.json';
import tc06a from '../data/test-cases/tc06a-innsending-nologin-soknad-body.json';
import tc06b from '../data/test-cases/tc06b-innsending-nologin-soknad-body.json';
import tc07 from '../data/test-cases/tc07-innsending-soknad-body.json';
import tc21a from '../data/test-cases/tc21a-innsending-nologin-soknad-body.json';
import tc21b from '../data/test-cases/tc21b-innsending-nologin-soknad-body.json';
import tc21c from '../data/test-cases/tc21c-innsending-nologin-soknad-body.json';
import tc21d from '../data/test-cases/tc21d-innsending-nologin-soknad-body.json';
import tc21e from '../data/test-cases/tc21e-innsending-soknad-body.json';
import tc21f from '../data/test-cases/tc21f-innsending-soknad-body.json';
import tc22 from '../data/test-cases/tc22-innsending-nologin-soknad-body.json';
import tc23a from '../data/test-cases/tc23a-innsending-nologin-soknad-body.json';
import tc23b from '../data/test-cases/tc23b-innsending-nologin-soknad-body.json';
import tc24 from '../data/test-cases/tc24-innsending-soknad-body.json';
import { compareBodyMiddleware } from '../utils/testCaseUtils';

const upload = multer();

const miniPdfFileBuffer = readFileSync(`${__dirname}/../../server/endpoints/innsending-api/data/mini.pdf`);

const objectToByteArray = (obj: any): number[] => Array.from(new TextEncoder().encode(JSON.stringify(obj)));

const base64Encode = (data: any): string => {
  return Buffer.from(data).toString('base64');
};

const convertToInnsendingApiResponse = (json: any): any => {
  return {
    ...json,
    hoveddokumentVariant: {
      ...json.hoveddokumentVariant,
      document: base64Encode(objectToByteArray(json.hoveddokumentVariant.document)),
    },
  };
};

function replySubmittedApplication(reqBody: any, innsendingsId: string): any {
  return {
    innsendingsId: innsendingsId,
    submittedAt: '2023-10-10T10:02:00.328667+02:00',
    title: reqBody.title,
    mainDocumentFileId: null,
    attachments: reqBody.attachments.map((a) => ({
      ...a,
      uploadStatus: a.uploadStatus === 'LastetOpp' ? 'Innsendt' : a.uploadStatus,
    })),
    subsequentSubmissionDeadline: null,
    ettersendingsId: null,
  };
}

const okResponseHandlerNologinSubmission = (req, res) => {
  const { body, params } = req;
  const { innsendingsId } = params;
  res.status(200);
  res.contentType('application/json; charset=UTF-8');
  res.send(replySubmittedApplication(body, innsendingsId));
};

export default [
  {
    id: 'get-active-tasks',
    url: '/send-inn/frontend/v1/skjema/*',
    method: 'GET',
    variants: [
      {
        id: 'success',
        type: 'json',
        options: {
          status: 200,
          body: paabegyntMellomlagringOgInnsendt,
        },
      },
      {
        id: 'success-mellomlagring',
        type: 'json',
        options: {
          status: 200,
          body: paabegyntMellomlagring,
        },
      },
      {
        id: 'success-ettersending',
        type: 'json',
        options: {
          status: 200,
          body: paabegyntInnsendt,
        },
      },
    ],
  },
  {
    id: 'post-soknad',
    url: '/send-inn/fyllUt/v1/soknad*',
    method: 'POST',
    variants: [
      {
        id: 'success-hardcoded',
        type: 'json',
        options: {
          status: 201,
          body: responseWithInnsendingsId,
        },
      },
      {
        id: 'success',
        type: 'middleware',
        options: {
          middleware: (req, res) => {
            res.status(200);
            res.contentType('application/json; charset=UTF-8');
            res.send({
              ...convertToInnsendingApiResponse(req.body),
              innsendingsId: uuidv4(),
            });
          },
        },
      },
      {
        id: 'already-exists',
        type: 'middleware',
        options: {
          middleware: (req, res) => {
            res.contentType('application/json; charset=UTF-8');
            // Like innsending-api, force=true creates a new draft even when one already exists.
            if (req.query.force === 'true') {
              res.status(201);
              res.send({
                ...convertToInnsendingApiResponse(req.body),
                innsendingsId: uuidv4(),
              });
              return;
            }
            res.status(200);
            res.send({ status: 'soknadAlreadyExists' });
          },
        },
      },
    ],
  },
  {
    id: 'put-soknad',
    url: '/send-inn/fyllUt/v1/soknad/:innsendingsId',
    method: 'PUT',
    variants: [
      {
        id: 'success',
        type: 'middleware',
        options: {
          middleware: (req, res) => {
            const { innsendingsId } = req.params;
            res.status(200);
            res.contentType('application/json; charset=UTF-8');
            res.send(
              convertToInnsendingApiResponse({
                innsendingsId: innsendingsId,
                endretDato: '2023-10-10T10:02:00.328667+02:00',
                hoveddokumentVariant: {
                  document: {
                    data: req.body.submission,
                  },
                },
              }),
            );
          },
        },
      },
      {
        id: 'failure',
        type: 'text',
        options: {
          status: 500,
          body: 'Internal Server Error',
        },
      },
    ],
  },
  {
    id: 'get-soknad',
    url: '/send-inn/fyllUt/v1/soknad/:innsendingsId',
    method: 'GET',
    variants: [
      {
        id: 'success-1',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringValid1),
        },
      },
      {
        id: 'success-summary-page-with-legacy-attachment',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse({
            ...mellomlagringValid1,
            skjemanr: 'summarypagedownload',
            hoveddokumentVariant: {
              ...mellomlagringValid1.hoveddokumentVariant,
              document: {
                language: 'nb-NO',
                data: {
                  data: {
                    fodselsnummerDNummerSoker:
                      yourInformationResumedWithIdentity.hoveddokumentVariant.document.data.data.dineOpplysninger
                        .identitet.identitetsnummer,
                  },
                  selfDeclaration: true,
                },
              },
            },
            vedleggsListe: [{ vedleggsnr: 'N6', tittel: 'Annet', label: 'Min fil', pakrevd: false }],
          }),
        },
      },
      {
        id: 'success-2',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringValid2),
        },
      },
      {
        id: 'success-extra-values',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringValidExtraValues),
        },
      },
      {
        id: 'success-prefill-data',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(prefillDataNames),
        },
      },
      {
        id: 'success-your-information-with-identity',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(yourInformationResumedWithIdentity),
        },
      },
      {
        id: 'success-your-information-without-person-data',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(yourInformationCreatedWithoutPersonData),
        },
      },
      {
        id: 'success-mellomlagring-nested-norwegian-business',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringNestedValuesNorwegianBusiness),
        },
      },
      {
        id: 'success-mellomlagring-nested-foreign-business',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringNestedValuesForeignBusiness),
        },
      },
      {
        id: 'success-driving-list',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringDrivingList),
        },
      },
      {
        id: 'success-driving-list-no-dates',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringDrivingListNoDates),
        },
      },
      {
        id: 'success-activities-empty',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringActivities),
        },
      },
      {
        id: 'success-activities-prefilled-maalgruppe',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringActivitiesPrefilledMaalgruppe),
        },
      },
      {
        id: 'success-checkbox',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringCheckbox),
        },
      },
      {
        id: 'success-month-picker',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringMonthPicker),
        },
      },
      {
        id: 'success-select-boxes',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringSelectBoxes),
        },
      },
      {
        id: 'success-radio',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(mellomlagringRadio),
        },
      },
      {
        id: 'container123-complete',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(container123Complete),
        },
      },
      {
        id: 'containerdatagrid123-complete',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(containerDatagrid123Complete),
        },
      },
      {
        id: 'form-select-partial-v1',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(formSelectSoknadPartialV1),
        },
      },
      {
        id: 'form-select-complete-v1',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(formSelectSoknadCompleteV1),
        },
      },
      {
        id: 'form-select-invalid-country-v1',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(formSelectSoknadInvalidCountryV1),
        },
      },
      {
        id: 'form-select-invalid-instrument-v1',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(formSelectSoknadInvalidInstrumentV1),
        },
      },
      {
        id: 'nav083501-complete-v1',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(nav083591soknadComplete),
        },
      },
      {
        id: 'nav083501-incomplete-v1',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(nav083501IncompleteDraft),
        },
      },
      {
        id: 'success-stdigital',
        type: 'json',
        options: {
          status: 200,
          body: convertToInnsendingApiResponse(stdigital),
        },
      },
      {
        id: 'not-found',
        type: 'json',
        options: {
          status: 404,
          body: {
            message: 'Fant ikke søknad med innsendingsid not-found',
            errorCode: 'resourceNotFound',
          },
        },
      },
      {
        id: 'failure',
        type: 'text',
        options: {
          status: 500,
          body: 'Internal Server Error',
        },
      },
    ],
  },
  {
    id: 'delete-digital-application',
    url: '/send-inn/v1/application-digital/:innsendingsId',
    method: 'DELETE',
    variants: [
      {
        id: 'success',
        type: 'status',
        options: {
          status: 204,
        },
      },
      {
        id: 'failure',
        type: 'text',
        options: {
          status: 500,
          body: 'FAILURE',
        },
      },
    ],
  },
  {
    id: 'merge-files',
    url: '/send-inn/fyllUt/v1/merge-filer',
    method: 'POST',
    variants: [
      {
        id: 'success',
        type: 'json',
        options: {
          status: 200,
          body: { mergedFile: 'bWVyZ2VkRmlsZWJvZHk=' },
        },
      },
      {
        id: 'failure',
        type: 'text',
        options: {
          status: 500,
          body: 'Internal server error',
        },
      },
    ],
  },
  {
    id: 'upload-file',
    url: '/send-inn/v1/application-(nologin|digital)/:innsendingsId/attachments/:attachmentId',
    method: 'POST',
    variants: [
      {
        id: 'success',
        type: 'middleware',
        options: {
          middleware(req, res, next) {
            upload.single('file')(req, res, (err) => {
              if (err) {
                return next(err);
              }
              res.status(201);
              res.contentType('application/json; charset=UTF-8');
              res.send({
                id: uuidv4(),
                name: req.file?.originalname ?? 'test.txt',
                size: req.file?.size ?? 40000,
              });
            });
          },
        },
      },
      {
        id: 'failure',
        type: 'json',
        options: {
          status: 500,
          body: { message: 'Feil ved opplasting av fil', errorCode: 'fileUploadError' },
        },
      },
      {
        id: 'bad-request-too-many-pages',
        type: 'json',
        options: {
          status: 400,
          body: { message: 'Feil ved opplasting av fil', errorCode: 'illegalAction.fileWithTooManyPages' },
        },
      },
      {
        id: 'forbidden',
        type: 'json',
        options: {
          status: 403,
          body: {
            ok: false,
          },
        },
      },
      {
        id: 'service-unavailable',
        type: 'json',
        options: {
          status: 503,
          body: { message: 'NOLOGIN is not available', errorCode: 'temporarilyUnavailable' },
        },
      },
    ],
  },
  {
    id: 'download-file-digital',
    url: '/send-inn/v1/application-digital/:innsendingsId/attachments/:attachmentId/:fileId',
    method: 'GET',
    variants: [
      {
        id: 'success',
        type: 'middleware',
        options: {
          middleware(req, res) {
            res.status(200);
            res.setHeader('Content-Type', 'application/octet-stream');
            res.setHeader('Content-Disposition', `attachment; filename="${req.params.fileId}.txt"`);
            res.send(miniPdfFileBuffer);
          },
        },
      },
      {
        id: 'failure',
        type: 'json',
        options: {
          status: 500,
          body: { message: 'Feil ved nedlasting av fil', errorCode: 'fileDownloadError' },
        },
      },
    ],
  },
  {
    id: 'delete-nologin-application',
    url: '/send-inn/v1/application-nologin/:innsendingsId',
    method: 'DELETE',
    variants: [
      {
        id: 'success',
        type: 'status',
        options: {
          status: 204,
        },
      },
    ],
  },
  {
    id: 'delete-files',
    url: '/send-inn/v1/application-nologin/:innsendingsId/attachments/:attachmentId',
    method: 'DELETE',
    variants: [
      {
        id: 'success',
        type: 'status',
        options: {
          status: 204,
        },
      },
    ],
  },
  {
    id: 'delete-file',
    url: '/send-inn/v1/application-nologin/:innsendingsId/attachments/:attachmentId/:fileId',
    method: 'DELETE',
    variants: [
      {
        id: 'success',
        type: 'status',
        options: {
          status: 204,
        },
      },
    ],
  },
  {
    id: 'get-prefill-data',
    url: '/send-inn/fyllUt/v1/prefill-data',
    method: 'GET',
    variants: [
      {
        id: 'success',
        type: 'json',
        options: {
          status: 200,
          body: prefillData,
        },
      },
      {
        id: 'success-usa',
        type: 'json',
        options: {
          status: 200,
          body: prefillDataUsa,
        },
      },
      {
        id: 'success-empty',
        type: 'json',
        options: {
          status: 200,
          body: {},
        },
      },
      {
        id: 'failure',
        type: 'text',
        options: {
          status: 500,
          body: 'Internal Server Error',
        },
      },
      {
        id: 'success-empty-maalgruppe',
        type: 'json',
        options: {
          status: 200,
          body: {
            ...prefillData,
            sokerMaalgruppe: undefined,
          },
        },
      },
    ],
  },
  {
    id: 'get-activities',
    url: '/send-inn/fyllUt/v1/aktiviteter',
    method: 'GET',
    variants: [
      {
        id: 'success',
        type: 'middleware',
        options: {
          middleware: (req, res) => {
            const dagligreise = req.query.dagligreise;

            res.status(200);
            res.contentType('application/json; charset=UTF-8');

            if (dagligreise === 'true') {
              res.send(activitiesMultiple); // Includes saksinformasjon (vedtak for daglig reise)
            } else {
              res.send(activities);
            }
          },
        },
      },
      {
        id: 'success-multiple',
        type: 'json',
        options: {
          status: 200,
          body: activitiesMultiple,
        },
      },
      {
        id: 'success-future',
        type: 'json',
        options: {
          status: 200,
          body: activitesFuture,
        },
      },
      {
        id: 'success-empty',
        type: 'json',
        options: {
          status: 200,
          body: [],
        },
      },
      {
        id: 'failure',
        type: 'json',
        options: {
          status: 500,
          body: {
            message: 'Serverfeil ved henting av aktiviteter',
            errorCode: 'arenaError',
          },
        },
      },
    ],
  },
  {
    id: 'post-digital-soknad',
    url: '/send-inn/v1/application-digital/:innsendingsId',
    method: 'POST',
    variants: [
      {
        id: 'success',
        type: 'middleware',
        options: {
          middleware(req, res) {
            const { body, params } = req;
            const { innsendingsId } = params;
            res.status(200);
            res.contentType('application/json; charset=UTF-8');
            res.send(replySubmittedApplication(body, innsendingsId));
          },
        },
      },
      {
        id: 'success-tc07',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc07,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc21e',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc21e,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc21f',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc21f,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc24',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc24,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
    ],
  },
  {
    id: 'post-nologin-soknad',
    url: '/send-inn/v1/application-nologin/:innsendingsId',
    method: 'POST',
    variants: [
      {
        id: 'success',
        type: 'middleware',
        options: {
          middleware(req, res) {
            const { body, params } = req;
            const { innsendingsId } = params;
            res.status(200);
            res.contentType('application/json; charset=UTF-8');
            res.send(replySubmittedApplication(body, innsendingsId));
          },
        },
      },
      {
        id: 'service-unavailable',
        type: 'json',
        options: {
          status: 503,
          body: { message: 'NOLOGIN is not available', errorCode: 'temporarilyUnavailable' },
        },
      },
      {
        id: 'success-tc01',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc01,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc02',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc02,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc05',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc05,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc06a',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc06a,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc06b',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc06b,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc21a',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc21a,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc21b',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc21b,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc21c',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc21c,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc21d',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc21d,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc22',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc22,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc23a',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc23a,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
      {
        id: 'success-tc23b',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc23b,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            okResponseHandlerNologinSubmission,
          ),
        },
      },
    ],
  },
];
