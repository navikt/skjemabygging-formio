import { defineSpecMocks } from '@mocks/builders';
import { datePickerForm, datePickerTranslations } from './forms/datepicker';
import { datePickerAdvancedForm, datePickerAdvancedTranslations } from './forms/datepickeradvanced';
import { datePickerCrossPageForm, datePickerCrossPageTranslations } from './forms/datepickercrosspage';

export default defineSpecMocks({
  forms: [
    { form: datePickerForm(), translations: datePickerTranslations() },
    { form: datePickerCrossPageForm(), translations: datePickerCrossPageTranslations() },
    { form: datePickerAdvancedForm(), translations: datePickerAdvancedTranslations() },
  ],
});
