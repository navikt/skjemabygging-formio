import { defineSpecMocks, draft } from '@mocks/builders';
import {
  mellomlagringIntroForm,
  mellomlagringLargeForm,
  mellomlagringLargeTranslations,
  mellomlagringLegacyForm,
  mellomlagringLegacyTranslations,
  mellomlagringMainForm,
  mellomlagringMainV2Form,
  mellomlagringPartialForm,
  mellomlagringPartialTranslations,
  mellomlagringSelectForm,
  mellomlagringSelectV2Form,
} from './form';

const mainForm = mellomlagringMainForm();
const mainV2Form = mellomlagringMainV2Form();
const introForm = mellomlagringIntroForm();
const selectForm = mellomlagringSelectForm();
const selectV2Form = mellomlagringSelectV2Form();
const legacyForm = mellomlagringLegacyForm();

const VALID_MAIN_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc3';
const EXTRA_VALUES_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc4';
const INTRO_DRAFT_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc5';
const MAIN_V2_DRAFT_ID = '8e3c3621-76d7-4ebd-90d4-34448ebcccc6';
const UPDATE_ERROR_ID = 'f99dc639-add1-468f-b4bb-961cdfd1e599';
const SELECT_COMPLETE_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b6';
const SELECT_PARTIAL_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b7';
const SELECT_INVALID_COUNTRY_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b8';
const SELECT_INVALID_INSTRUMENT_ID = 'df6c8a69-9eb0-4878-b51f-38b3849ef9b9';
const LEGACY_COMPLETE_ID = '2db25aab-3524-4426-a333-489542bf16bf';
const LEGACY_INCOMPLETE_ID = '2db25aab-3524-4426-a333-489542bf16c0';

const mainValidAttachments = [
  {
    attachmentId: 'eijyzy',
    navId: 'eijyzy',
    type: 'default' as const,
    value: 'ettersender',
    title: 'Oppmøtebekreftelse',
    files: [],
  },
  {
    attachmentId: 'e3dw1sg',
    navId: 'e3dw1sg',
    type: 'default' as const,
    value: 'ettersender',
    title: 'Bekreftelse på at du av helsemessige årsaker må benytte dyrere transport',
    files: [],
  },
  {
    attachmentId: 'em26fir',
    navId: 'em26fir',
    type: 'other' as const,
    value: 'nei',
    title: 'Annet',
    files: [],
  },
];

const mainValidData = {
  dineOpplysninger: { identitet: { identitetsnummer: '08842748500' } },
  hvaDrakkDuTilFrokost: '',
  hvaSpisteDuTilFrokost: '',
  onskerDuAFaGavenInnpakket: 'nei',
  hemmeligKode: '',
  kryssAvHvisDuOnskerDagligReklamePaEPost: false,
  hvordanOnskerDuAMottaPakken: { label: 'På døra', value: 'paDora' },
};

const selectAttachments = [
  {
    attachmentId: 'e772p7',
    navId: 'e772p7',
    type: 'default' as const,
    value: 'ettersender',
    title: 'Kursbevis',
    files: [],
  },
  {
    attachmentId: 'e9er54e',
    navId: 'e9er54e',
    type: 'other' as const,
    value: 'nei',
    title: 'Annet',
    files: [],
  },
];

const legacyBaseData = {
  fornavnSoker: 'Test',
  etternavnSoker: 'Testesen',
  harDuNorskFodselsnummerEllerDNummer: 'ja',
  fodselsnummerDNummerSoker: '08842748500',
  hvaSlagsVirksomhetDriverDu: { selvstendigNaeringsdrivende: true, frilanser: true },
  landvelger: { label: 'Frankrike', value: 'FR' },
};

const legacyAttachments = [
  {
    attachmentId: 'eiaivlp',
    navId: 'eiaivlp',
    type: 'default' as const,
    value: 'ettersender',
    title: 'Personinntektsskjema',
    files: [],
  },
  {
    attachmentId: 'ec09wv',
    navId: 'ec09wv',
    type: 'other' as const,
    value: 'nei',
    title: 'Annet',
    files: [],
  },
];

export default defineSpecMocks({
  forms: [
    { form: mainForm },
    { form: mainV2Form },
    { form: introForm },
    { form: selectForm },
    { form: selectV2Form },
    { form: mellomlagringPartialForm(), translations: mellomlagringPartialTranslations() },
    { form: mellomlagringLargeForm(), translations: mellomlagringLargeTranslations() },
    { form: legacyForm, translations: mellomlagringLegacyTranslations() },
  ],
  drafts: [
    draft(mainForm, {
      innsendingsId: VALID_MAIN_ID,
      submission: { data: mainValidData, attachments: mainValidAttachments },
    }),
    draft(mainForm, {
      innsendingsId: UPDATE_ERROR_ID,
      submission: { data: mainValidData, attachments: mainValidAttachments },
    }),
    draft(introForm, {
      innsendingsId: INTRO_DRAFT_ID,
      submission: { data: mainValidData, attachments: mainValidAttachments },
    }),
    draft(mainV2Form, {
      innsendingsId: MAIN_V2_DRAFT_ID,
      submission: { data: mainValidData, attachments: mainValidAttachments },
    }),
    draft(mainForm, {
      innsendingsId: EXTRA_VALUES_ID,
      submission: {
        data: {
          ...mainValidData,
          hvaSyntesDuOmFrokosten: 'Helt ok',
          slettetTekstfelt: 'Verdi som skal fjernes',
          datagrid: [
            { tekstfelt: 'Hoppeslott', tekstfelt1: 'Grønn' },
            { tekstfelt: 'Hund', tekstfelt1: 'Svart' },
          ],
          datagrid1: [
            { tekstfelt: 'Katt', tekstfelt1: 'Blå' },
            { tekstfelt: 'Kanarifugl', tekstfelt1: 'Gul' },
          ],
          'container.slettetTekstFelt': 'Verdi fra container som skal fjernes',
        },
        attachments: mainValidAttachments,
      },
    }),
    draft(selectForm, {
      innsendingsId: SELECT_COMPLETE_ID,
      submission: {
        data: {
          dineOpplysninger: { identitet: { identitetsnummer: '08842748500' } },
          velgInstrument: { label: 'Piano', value: 'piano' },
          velgLand: { label: 'Italia', value: 'IT' },
          velgValutaDuVilBetaleMed: { label: 'Euro (EUR)', value: 'EUR' },
        },
        attachments: selectAttachments,
      },
    }),
    draft(selectForm, {
      innsendingsId: SELECT_PARTIAL_ID,
      submission: {
        data: {
          dineOpplysninger: { identitet: { identitetsnummer: '08842748500' } },
          velgInstrument: { label: 'Piano', value: 'piano' },
        },
        attachments: selectAttachments,
      },
    }),
    draft(selectForm, {
      innsendingsId: SELECT_INVALID_COUNTRY_ID,
      submission: {
        data: {
          dineOpplysninger: { identitet: { identitetsnummer: '08842748500' } },
          velgInstrument: { label: 'Piano', value: 'piano' },
          velgLand: { label: 'Invalid country', value: 'INVALID' },
          velgValutaDuVilBetaleMed: { label: 'Euro (EUR)', value: 'EUR' },
        },
        attachments: selectAttachments,
      },
    }),
    draft(selectV2Form, {
      innsendingsId: SELECT_INVALID_INSTRUMENT_ID,
      submission: {
        data: {
          dineOpplysninger: { identitet: { identitetsnummer: '08842748500' } },
          velgInstrument: { label: 'Piano', value: 'piano' },
          velgLand: { label: 'Italia', value: 'IT' },
          velgValutaDuVilBetaleMed: { label: 'Euro (EUR)', value: 'EUR' },
        },
        attachments: selectAttachments,
      },
    }),
    draft(legacyForm, {
      innsendingsId: LEGACY_COMPLETE_ID,
      submission: { data: legacyBaseData, attachments: legacyAttachments },
    }),
    draft(legacyForm, {
      innsendingsId: LEGACY_INCOMPLETE_ID,
      submission: {
        data: { ...legacyBaseData, fornavnSoker: '' },
        attachments: legacyAttachments,
      },
    }),
  ],
  scenarios: {
    'draft-not-found': {
      'innsending.getDraft': { status: 404, json: { errorCode: 'NOT_FOUND' } },
    },
    'delete-draft-failure': {
      'innsending.deleteDigitalApplication': { status: 500, json: { message: 'Delete failed' } },
    },
    'update-draft-failure': {
      'innsending.updateDraft': { status: 500, json: { message: 'Update failed' } },
    },
  },
});
