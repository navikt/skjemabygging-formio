import { defineSpecMocks, draft } from '@mocks/builders';
import { monthPickerDraftForm, monthPickerDraftTranslations, monthPickerForm, monthPickerTranslations } from './form';

const draftForm = monthPickerDraftForm();

export default defineSpecMocks({
  forms: [
    { form: monthPickerForm(), translations: monthPickerTranslations() },
    { form: draftForm, translations: monthPickerDraftTranslations() },
  ],
  drafts: [
    draft(draftForm, {
      innsendingsId: '7c2d9a41-3e5b-4f8a-9b12-5d6e7f8a9b10',
      submission: {
        data: {
          requiredMonthPicker: '2022-02',
          minMaxMonthPicker: 'not-a-date',
          relativeMonthPicker: '2022-01',
        },
      },
    }),
  ],
});
