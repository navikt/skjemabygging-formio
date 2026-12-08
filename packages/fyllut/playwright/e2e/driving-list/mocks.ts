import { defineSpecMocks, draft } from '@mocks/builders';
import { drivingListForm, drivingListTranslations } from './forms/drivinglist';
import { drivingListComplexForm, drivingListComplexTranslations } from './forms/drivinglistcomplex';

const SAVED_WITH_DATES_DRAFT_ID = '8495201b-71fd-4a95-82f8-d224d32237e5';
const SAVED_NO_DATES_DRAFT_ID = 'a66e8932-ce2a-41c1-932b-716fc487813b';

const futureActivities = [
  {
    aktivitetId: '142075136',
    aktivitetstype: 'ARBTREN',
    aktivitetsnavn: 'Arbeidstrening',
    periode: { fom: '2099-01-01', tom: '2099-08-31' },
    aktivitetsstatus: 'BEHOV',
    aktivitetsstatusnavn: 'Behov',
    erStoenadsberettigetAktivitet: true,
    erUtdanningsaktivitet: false,
    saksinformasjon: {
      saksnummerArena: '14796767',
      sakstype: 'TSO',
      vedtaksinformasjon: [
        {
          vedtakId: '43258683',
          dagsats: 67,
          periode: { fom: '2099-01-01', tom: '2099-08-31' },
          trengerParkering: true,
          betalingsplan: [
            {
              betalingsplanId: '15573660',
              beloep: 335,
              utgiftsperiode: { fom: '2099-01-01', tom: '2099-01-07' },
              journalpostId: '480716180',
            },
            {
              betalingsplanId: '15573661',
              beloep: 335,
              utgiftsperiode: { fom: '2099-01-08', tom: '2099-01-14' },
            },
          ],
        },
      ],
    },
    maalgruppe: {
      gyldighetsperiode: { fom: '2099-01-01', tom: '2099-05-13' },
      maalgruppetype: 'ARBSOKERE',
      maalgruppenavn: 'Arbeidssøker',
    },
  },
  {
    aktivitetId: '142075139',
    aktivitetstype: 'AVKLARAG',
    aktivitetsnavn: 'Avklaring',
    periode: { fom: '2099-02-01', tom: '2099-04-30' },
    aktivitetsstatus: 'BEHOV',
    aktivitetsstatusnavn: 'Behov',
    erStoenadsberettigetAktivitet: true,
    erUtdanningsaktivitet: false,
    saksinformasjon: {
      saksnummerArena: '14796871',
      sakstype: 'TSO',
      vedtaksinformasjon: [
        {
          vedtakId: '43258859',
          dagsats: 67,
          periode: { fom: '2099-02-01', tom: '2099-03-31' },
          trengerParkering: false,
          betalingsplan: [
            {
              betalingsplanId: '15573854',
              beloep: 335,
              utgiftsperiode: { fom: '2099-02-01', tom: '2099-02-07' },
            },
          ],
        },
      ],
    },
    maalgruppe: {
      gyldighetsperiode: { fom: '2099-02-01', tom: '2099-06-01' },
      maalgruppetype: 'ENSFORUTD',
      maalgruppenavn: 'Enslig forsørger under utdanning',
    },
  },
];

const complexForm = drivingListComplexForm();

export default defineSpecMocks({
  forms: [
    { form: drivingListForm(), translations: drivingListTranslations() },
    { form: complexForm, translations: drivingListComplexTranslations() },
  ],
  drafts: [
    draft(complexForm, {
      innsendingsId: SAVED_WITH_DATES_DRAFT_ID,
      language: 'nb-NO',
      submission: {
        data: {
          drivinglist: {
            selectedVedtaksId: '43258683',
            dates: [
              { date: '2024-01-08', parking: '', betalingsplanId: '14514541' },
              { date: '2024-01-12', parking: '50', betalingsplanId: '14514542' },
              { date: '2024-01-15', parking: '100', betalingsplanId: '14514540' },
            ],
          },
        },
      },
    }),
    draft(complexForm, {
      innsendingsId: SAVED_NO_DATES_DRAFT_ID,
      language: 'nb-NO',
      submission: {
        data: {
          drivinglist: {
            selectedVedtaksId: '43258683',
          },
        },
      },
    }),
  ],
  endpoints: {
    'innsending.activities': {
      'future-activities': {
        json: futureActivities,
      },
    },
  },
});

export { SAVED_NO_DATES_DRAFT_ID, SAVED_WITH_DATES_DRAFT_ID };
