import { defineSpecMocks, draft } from '@mocks/builders';
import {
  mellomlagringNestedValuesForm,
  mellomlagringNestedValuesTranslations,
} from './forms/mellomlagringnestedvalues';

const form = mellomlagringNestedValuesForm();

export default defineSpecMocks({
  forms: [{ form, translations: mellomlagringNestedValuesTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: 'e212cb83-e1da-4134-a228-2809eede2b92',
      submission: {
        data: {
          betalerDuSkattTilNorge: 'ja',
          hvilkenVirksomhetFarDuInntektenFra: {
            norskVirksomhet: true,
            utenlandskVirksomhet: false,
          },
          mottarDuITilleggPensjonOffentligeEllerPrivate: 'nei',
          harDuAndreArbeidsinntekter: 'nei',
          norskVirksomhet: {
            hvaMottarDu: {
              lonn: false,
              stipend: true,
            },
            stipend: {
              angiSum: 800,
              hvemUtbetalerStipendet: 'Lånekassa',
            },
          },
        },
        selfDeclaration: true,
      },
    }),
    draft(form, {
      innsendingsId: 'a212cb83-e1da-4134-a228-2809eede2b92',
      submission: {
        data: {
          betalerDuSkattTilNorge: 'ja',
          hvilkenVirksomhetFarDuInntektenFra: {
            norskVirksomhet: false,
            utenlandskVirksomhet: true,
          },
          mottarDuITilleggPensjonOffentligeEllerPrivate: 'nei',
          harDuAndreArbeidsinntekter: 'nei',
          utenlandskVirksomhet1: {
            hvaMottarDu1: {
              lonn: true,
              stipend: false,
            },
            lonn: {
              angiSum: 900,
              mottarDuUtenlandstillegg: 'nei',
              mottarDuNaturalytelser: 'nei',
            },
          },
        },
        selfDeclaration: true,
      },
    }),
  ],
});
