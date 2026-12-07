import { defineSpecMocks, draft } from '@mocks/builders';
import { containerForm, containerTranslations } from './forms/container';
import { containerNestedForm, containerNestedTranslations } from './forms/containernested';

const nestedForm = containerNestedForm();

export default defineSpecMocks({
  forms: [
    { form: containerForm(), translations: containerTranslations() },
    { form: nestedForm, translations: containerNestedTranslations() },
  ],
  drafts: [
    draft(nestedForm, {
      innsendingsId: 'a1b2c3d4-1e2f-4a5b-8c9d-0e1f2a3b4c5d',
      submission: {
        data: {
          visYtreContainer: 'ja',
          visIndreContainer: 'ja',
          ytreContainer: {
            ytreTekstfelt: 'Jeg er ytterst',
            indreContainer: {
              indreTekstfelt: 'Jeg er innerst',
            },
          },
        },
      },
    }),
  ],
});
