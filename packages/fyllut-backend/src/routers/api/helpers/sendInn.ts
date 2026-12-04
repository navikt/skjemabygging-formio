import {
  Form,
  FormsApiTranslationMap,
  formsApiTranslationUtils,
  SendInnApplication,
  SendInnAttachment,
  SendInnMainDocument,
  Submission,
  TranslationLang,
  validatorUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { logger } from '../../../logger';
import { base64EncodeByteArray } from '../../../utils/base64';
import { HttpError } from '../../../utils/errors/HttpError';

const DEFAULT_LANGUAGE = 'nb';
const objectToByteArray = (obj: object) => Array.from(new TextEncoder().encode(JSON.stringify(obj)));

const byteArrayToObject = (byteArray?: Buffer) => JSON.parse(new TextDecoder().decode(byteArray));

const sanitizeInnsendingsId = (innsendingsId: string) => {
  if (!innsendingsId) return innsendingsId;

  return innsendingsId.replace(/[./]/g, '');
};

const validateInnsendingsId = (innsendingsId: string | undefined, supplementaryMessage?: string) => {
  let errorMessage;
  if (!innsendingsId) {
    errorMessage = 'InnsendingsId mangler.';
  } else if (!validatorUtils.isValidUuid(innsendingsId)) {
    errorMessage = `${innsendingsId} er ikke en gyldig innsendingsId.`;
  }
  if (errorMessage && supplementaryMessage) {
    errorMessage = `${errorMessage} ${supplementaryMessage}`;
  }
  if (errorMessage) {
    logger.error(errorMessage);
  }
  return errorMessage;
};

const assembleSendInnSoknadBody = (
  requestBody: {
    form: Form;
    submission: Submission;
    language: TranslationLang;
    translations?: FormsApiTranslationMap;
    attachments?: SendInnAttachment[];
    otherDocumentation?: boolean | undefined;
    innsendingsId?: string;
  },
  idportenPid: string,
  fyllutUrl: string,
  submissionPdfAsByteArray: number[] | null = null,
): SendInnApplication => {
  const { form, submission, language, translations = {}, attachments, otherDocumentation, innsendingsId } = requestBody;
  const translate = formsApiTranslationUtils.createTranslate(translations, language);

  const dokumentMetaData = {
    vedleggsnr: form.properties.skjemanummer,
    label: translate(form.title),
    tittel: translate(form.title),
  };

  const hoveddokument: SendInnMainDocument = {
    ...dokumentMetaData,
    mimetype: 'application/pdf',
    pakrevd: true,
    document: submissionPdfAsByteArray ? base64EncodeByteArray(submissionPdfAsByteArray) : null,
  };

  const hoveddokumentVariant: SendInnMainDocument = {
    ...dokumentMetaData,
    mimetype: 'application/json',
    pakrevd: false,
    document: base64EncodeByteArray(
      objectToByteArray({
        language: language || DEFAULT_LANGUAGE,
        formRevision: form.revision,
        data: submission,
      }),
    ),
  };

  const body: SendInnApplication = {
    brukerId: idportenPid,
    skjemanr: form.properties.skjemanummer,
    skjemaPath: form.path,
    tittel: translate(form.title),
    tema: form.properties.tema,
    spraak: language || DEFAULT_LANGUAGE,
    hoveddokument,
    hoveddokumentVariant,
    innsendingsId,
  };

  if (form.properties.mellomlagringDurationDays) {
    body.mellomlagringDager = parseInt(form.properties.mellomlagringDurationDays);
  }

  if (form.properties.ettersendelsesfrist) {
    body.fristForEttersendelse = parseInt(form.properties.ettersendelsesfrist);
  }

  if (attachments) {
    body.vedleggsListe = attachments.map((attachment) => ({
      ...attachment,
      label: translate(attachment.label),
      beskrivelse: translate(attachment.beskrivelse),
      tittel: translate(attachment.tittel),
      ...(attachment.vedleggskjema && {
        vedleggsurl: `${fyllutUrl}/${attachment.vedleggskjema}?sub=papernocoverpage`,
      }),
    }));
  }

  if (otherDocumentation !== undefined) {
    body.kanLasteOppAnnet = otherDocumentation;
  }

  return body;
};

const isNotFound = (response: { status: number }, responseError: HttpError | undefined) =>
  response.status === 404 ||
  responseError?.http_response_body?.errorCode === 'illegalAction.applicationSentInOrDeleted';

export {
  assembleSendInnSoknadBody,
  byteArrayToObject,
  isNotFound,
  objectToByteArray,
  sanitizeInnsendingsId,
  validateInnsendingsId,
};
