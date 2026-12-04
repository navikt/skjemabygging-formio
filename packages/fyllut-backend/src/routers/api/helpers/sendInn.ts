import {
  Form,
  FormsApiTranslationMap,
  formsApiTranslationUtils,
  Submission,
  TranslationLang,
  validatorUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import { logger } from '../../../logger';
import { base64EncodeByteArray } from '../../../utils/base64';

interface HovedDokument {
  vedleggsnr: string;
  label: string;
  tittel: string;
  mimetype: 'application/json' | 'application/pdf';
  pakrevd: boolean;
  document: string | null;
}

interface SendInnSoknadBody {
  brukerId: string;
  skjemanr: string;
  skjemaPath: string;
  tittel: string;
  tema: string;
  spraak: string;
  hoveddokument: HovedDokument;
  hoveddokumentVariant: HovedDokument;
  fristForEttersendelse?: number;
  innsendingsId?: string;
  mellomlagringDager?: number;
}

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
    innsendingsId?: string;
  },
  idportenPid: string,
): SendInnSoknadBody => {
  const { form, submission, language, translations = {}, innsendingsId } = requestBody;
  const translate = formsApiTranslationUtils.createTranslate(translations, language);

  const dokumentMetaData = {
    vedleggsnr: form.properties.skjemanummer,
    label: translate(form.title),
    tittel: translate(form.title),
  };

  const hoveddokument: HovedDokument = {
    ...dokumentMetaData,
    mimetype: 'application/pdf',
    pakrevd: true,
    document: null,
  };

  const hoveddokumentVariant: HovedDokument = {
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

  const body: SendInnSoknadBody = {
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

  return body;
};

export {
  assembleSendInnSoknadBody,
  byteArrayToObject,
  objectToByteArray,
  sanitizeInnsendingsId,
  validateInnsendingsId,
};
export type { SendInnSoknadBody };
