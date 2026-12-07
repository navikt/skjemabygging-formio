import { defineSpecMocks, draft } from '@mocks/builders';
import { activeTasksForm, activeTasksTranslations } from './form';

const form = activeTasksForm();
const EXISTING_DRAFT_ID = '11111111-add1-468f-b4bb-961cdfd1e599';
const ETTERSENDING_ID = '22222222-dffc-4769-9c72-fc41b817ec00';

const activeDraftTask = {
  brukerId: '19876898104',
  skjemanr: 'NAV-ACTIVE-01',
  tittel: 'Active tasks test form',
  tema: 'BAR',
  status: 'Opprettet',
  opprettetDato: '2020-04-08T10:00:00.625417+02:00',
  vedleggsListe: [],
  id: 1,
  innsendingsId: EXISTING_DRAFT_ID,
  ettersendingsId: null,
  spraak: 'nb',
  endretDato: '2020-04-08T10:00:00.625417+02:00',
  innsendtDato: null,
  visningsSteg: 0,
  visningsType: 'fyllUt',
  kanLasteOppAnnet: true,
  innsendingsFristDato: '2020-12-20T06:55:29.625358+02:00',
  forsteInnsendingsDato: null,
  fristForEttersendelse: 14,
  arkiveringsStatus: 'IkkeSatt',
  erSystemGenerert: false,
  soknadstype: 'soknad',
};

const activeEttersendingTask = {
  brukerId: '19876898104',
  skjemanr: 'NAV-ACTIVE-01',
  tittel: 'Active tasks test form',
  tema: 'BAR',
  status: 'Utfylt',
  opprettetDato: '2023-11-01T07:38:46.955047+01:00',
  vedleggsListe: [],
  id: 3,
  innsendingsId: ETTERSENDING_ID,
  ettersendingsId: null,
  spraak: 'nb',
  endretDato: '2023-11-01T07:38:46.962679+01:00',
  innsendtDato: null,
  visningsSteg: 0,
  visningsType: 'fyllUt',
  kanLasteOppAnnet: true,
  innsendingsFristDato: '2023-12-27T07:38:46.955047+01:00',
  forsteInnsendingsDato: null,
  fristForEttersendelse: 14,
  arkiveringsStatus: 'IkkeSatt',
  erSystemGenerert: false,
  soknadstype: 'ettersendelse',
};

export default defineSpecMocks({
  forms: [{ form, translations: activeTasksTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: EXISTING_DRAFT_ID,
      submission: { data: { navn: 'Ola Nordmann' } },
    }),
  ],
  scenarios: {
    'already-exists': {
      'innsending.createDraft': async (req, res, { sendDefault }) => {
        if (req.query.force === 'true') {
          await sendDefault();
          return;
        }
        res.status(200).json({ status: 'soknadAlreadyExists' });
      },
      'innsending.activeTasks': { json: [activeDraftTask] },
    },
    'draft-and-ettersending': {
      'innsending.activeTasks': { json: [activeDraftTask, activeEttersendingTask] },
    },
    'only-draft': {
      'innsending.activeTasks': { json: [activeDraftTask] },
    },
    'only-ettersending': {
      'innsending.activeTasks': { json: [activeEttersendingTask] },
    },
  },
});
