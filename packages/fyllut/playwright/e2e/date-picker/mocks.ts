import { defineSpecMocks } from '@mocks/builders';
import {
  datePickerAdvancedForm,
  datePickerAdvancedTranslations,
  datePickerCrossPageForm,
  datePickerCrossPageTranslations,
  datePickerForm,
  datePickerTranslations,
} from './form';

export default defineSpecMocks({
  forms: [
    { form: datePickerForm(), translations: datePickerTranslations() },
    { form: datePickerCrossPageForm(), translations: datePickerCrossPageTranslations() },
    { form: datePickerAdvancedForm(), translations: datePickerAdvancedTranslations() },
  ],
});
