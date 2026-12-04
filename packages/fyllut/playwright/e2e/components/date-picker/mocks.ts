import { defineSpecMocks } from '@mocks/builders';
import { datePickerForm, datePickerTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: datePickerForm(), translations: datePickerTranslations() }],
});
