import { defineSpecMocks, draft } from '@mocks/builders';
import { checkboxForm, checkboxTranslations } from './forms/checkbox';

const form = checkboxForm();

export default defineSpecMocks({
  forms: [{ form, translations: checkboxTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: 'a1c4e9b2-7d3f-4a8e-9c12-3b5d6e7f8a01',
      submission: {
        data: {
          avkryssingsboks: true,
          avkryssingsboksMedBeskrivelse: false,
          lastAvkryssingsboks: false,
          lastAvkryssingsboksAvkrysset: true,
          avkryssingsboksPakrevd: true,
          avkryssingsboksIkkePakrevd: false,
        },
        selfDeclaration: true,
      },
    }),
  ],
});
