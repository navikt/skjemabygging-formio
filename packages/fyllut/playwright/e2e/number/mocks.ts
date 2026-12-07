import { defineSpecMocks, draft } from '@mocks/builders';
import { numberForm, numberTranslations } from './forms/number';

const form = numberForm();

export default defineSpecMocks({
  forms: [{ form, translations: numberTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: 'd4f7b2e5-0a6c-4d1b-cf45-6e8a9b0c1d04',
      submission: {
        data: {
          tall: 0,
          tallMedBeskrivelse: 1000,
          desimaltall: 12.5,
        },
        selfDeclaration: true,
      },
    }),
  ],
});
