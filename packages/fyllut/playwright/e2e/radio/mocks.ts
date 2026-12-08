import { defineSpecMocks, draft } from '@mocks/builders';
import { radioForm, radioTranslations } from './forms/radio';

const form = radioForm();

export default defineSpecMocks({
  forms: [{ form, translations: radioTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: 'b2d5f0c3-8e4a-4b9f-ad23-4c6e7f8a9b02',
      submission: {
        data: {
          radio: 'nrkp2',
          radioMedBeskrivelse: 'nrkp13',
          radioknapperMedBeskrivelse: 'nei',
          radioknapperPakrevd: 'ja',
        },
        selfDeclaration: true,
      },
    }),
  ],
});
