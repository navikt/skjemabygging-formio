import { defineSpecMocks } from '../../../../../../mocks/server/defineSpecMocks';
import { datePickerForm, datePickerTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: datePickerForm(), translations: datePickerTranslations() }],
});
