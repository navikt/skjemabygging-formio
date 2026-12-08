import { defineSpecMocks, draft } from '@mocks/builders';
import { selectBoxesForm, selectBoxesTranslations } from './forms/selectboxes';

const form = selectBoxesForm();

export default defineSpecMocks({
  forms: [{ form, translations: selectBoxesTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: 'c3e6a1d4-9f5b-4c0a-be34-5d7f8a9b0c03',
      submission: {
        data: {
          velgAlternativer: { alt1: false, alt2: true },
          flervalgMedBeskrivelse: { valgA: true, valgB: true },
          flervalgMedVerdiBeskrivelser: { info: true, noinfo: false },
          flervalgMedTilleggsbeskrivelse: { altX: false, altY: true },
          flervalgPakrevd: { v1: true, v2: false },
          flervalgMedStandardverdi: { v1: false, v2: true },
        },
        selfDeclaration: true,
      },
    }),
  ],
});
