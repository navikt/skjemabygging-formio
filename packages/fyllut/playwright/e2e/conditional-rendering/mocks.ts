import { defineSpecMocks, draft } from '@mocks/builders';
import {
  conditionalRenderingChristmasForm,
  conditionalRenderingChristmasTranslations,
  conditionalRenderingDatagridForm,
  conditionalRenderingDatagridTranslations,
  conditionalRenderingHiddenForm,
  conditionalRenderingHiddenTranslations,
  conditionalRenderingMellomlagringForm,
  conditionalRenderingMellomlagringTranslations,
  conditionalRenderingRowForm,
  conditionalRenderingRowTranslations,
  conditionalRenderingSimpleForm,
  conditionalRenderingSimpleTranslations,
} from './form';

const mellomlagringForm = conditionalRenderingMellomlagringForm();

export default defineSpecMocks({
  forms: [
    { form: conditionalRenderingChristmasForm(), translations: conditionalRenderingChristmasTranslations() },
    { form: mellomlagringForm, translations: conditionalRenderingMellomlagringTranslations() },
    { form: conditionalRenderingHiddenForm(), translations: conditionalRenderingHiddenTranslations() },
    { form: conditionalRenderingDatagridForm(), translations: conditionalRenderingDatagridTranslations() },
    { form: conditionalRenderingRowForm(), translations: conditionalRenderingRowTranslations() },
    { form: conditionalRenderingSimpleForm(), translations: conditionalRenderingSimpleTranslations() },
  ],
  drafts: [
    draft(mellomlagringForm, {
      innsendingsId: '01234567-abcd-4ebd-90d4-34448ebaaaa2',
      language: 'nb-NO',
      submission: {
        data: {
          hvaDrakkDuTilFrokost: 'Jus',
          hvaSpisteDuTilFrokost: '',
          hvaSyntesDuOmFrokosten: 'Helt ok',
          onskerDuAFaGavenInnpakket: 'nei',
          hemmeligKode: '',
          kryssAvHvisDuOnskerDagligReklamePaEPost: false,
          hvordanOnskerDuAMottaPakken: {
            label: 'På døra',
            value: 'paDora',
          },
        },
      },
      endretDato: '2023-08-30T12:33:30.399543+02:00',
    }),
  ],
});
