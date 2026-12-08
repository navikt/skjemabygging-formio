import { defineSpecMocks, draft, prefillData } from '@mocks/builders';
import { activitiesForm, activitiesTranslations } from './forms/activities';
import { activitiesComplexForm, activitiesComplexTranslations } from './forms/activitiescomplex';

const ENGLISH_DRAFT_ID = '00000000-0000-4000-8000-000000000001';
const SAVED_MAALGRUPPE_DRAFT_ID = 'fb47c474-66c1-46ba-8124-723447a79e83';

const multipleActivities = [
  {
    aktivitetId: '142075136',
    aktivitetstype: 'ARBTREN',
    aktivitetsnavn: 'Arbeidstrening',
    periode: { fom: '2024-01-01', tom: '2024-08-31' },
    aktivitetsstatus: 'BEHOV',
    aktivitetsstatusnavn: 'Behov',
    erStoenadsberettigetAktivitet: true,
    erUtdanningsaktivitet: false,
    maalgruppe: {
      gyldighetsperiode: { fom: '2024-01-01', tom: '2024-05-13' },
      maalgruppetype: 'ARBSOKERE',
      maalgruppenavn: 'Arbeidssøker',
    },
  },
  {
    aktivitetId: '142075139',
    aktivitetstype: 'AVKLARAG',
    aktivitetsnavn: 'Avklaring',
    periode: { fom: '2024-02-01', tom: '2024-04-30' },
    aktivitetsstatus: 'BEHOV',
    aktivitetsstatusnavn: 'Behov',
    erStoenadsberettigetAktivitet: true,
    erUtdanningsaktivitet: false,
    maalgruppe: {
      gyldighetsperiode: { fom: '2024-02-01', tom: '2024-06-01' },
      maalgruppetype: 'ENSFORUTD',
      maalgruppenavn: 'Enslig forsørger under utdanning',
    },
  },
];

const prefillWithoutMaalgruppe = () => {
  const { sokerMaalgruppe: _, ...rest } = prefillData();
  return rest;
};

const displayForm = activitiesForm();
const complexForm = activitiesComplexForm();

export default defineSpecMocks({
  forms: [
    { form: displayForm, translations: activitiesTranslations() },
    { form: complexForm, translations: activitiesComplexTranslations() },
  ],
  drafts: [
    draft(displayForm, {
      innsendingsId: ENGLISH_DRAFT_ID,
      language: 'en',
      submission: { data: {} },
    }),
    draft(complexForm, {
      innsendingsId: SAVED_MAALGRUPPE_DRAFT_ID,
      language: 'nb-NO',
      submission: {
        data: {
          dineOpplysninger: {
            identitet: {
              identitetsnummer: '08842748500',
            },
          },
          container: {
            maalgruppe: {
              calculated: {
                maalgruppetype: 'ANNET',
              },
              prefilled: {
                gyldighetsperiode: {
                  fom: '2024-01-01',
                  tom: '2024-05-13',
                },
                maalgruppetype: 'MOTDAGPEN',
                maalgruppenavn: 'Mottaker av dagpenger',
              },
            },
            aktivitet: {
              aktivitetId: 'ingenAktivitet',
              text: 'Ingen relevant aktivitet registrert på meg',
            },
          },
        },
        selfDeclaration: true,
      },
    }),
  ],
  endpoints: {
    'innsending.activities': {
      'multiple-activities': {
        json: multipleActivities,
      },
    },
    'innsending.prefillData': {
      'without-maalgruppe': {
        json: prefillWithoutMaalgruppe(),
      },
    },
  },
});

export { ENGLISH_DRAFT_ID, SAVED_MAALGRUPPE_DRAFT_ID };
