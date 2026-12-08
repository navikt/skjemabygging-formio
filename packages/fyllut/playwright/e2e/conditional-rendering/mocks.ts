import { defineSpecMocks, draft } from '@mocks/builders';
import {
  conditionalRenderingChristmasForm,
  conditionalRenderingChristmasTranslations,
} from './forms/conditionalrenderingchristmas';

import {
  conditionalRenderingDatagridForm,
  conditionalRenderingDatagridTranslations,
} from './forms/conditionalrenderingdatagrid';

import {
  conditionalRenderingHiddenForm,
  conditionalRenderingHiddenTranslations,
} from './forms/conditionalrenderinghidden';

import {
  conditionalRenderingMellomlagringForm,
  conditionalRenderingMellomlagringTranslations,
} from './forms/conditionalrenderingmellomlagring';

import { conditionalRenderingRowForm, conditionalRenderingRowTranslations } from './forms/conditionalrenderingrow';

import {
  conditionalRenderingSimpleForm,
  conditionalRenderingSimpleTranslations,
} from './forms/conditionalrenderingsimple';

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
