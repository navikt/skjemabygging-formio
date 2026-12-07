import { defineSpecMocks } from '@mocks/builders';
import { clearOnHideForm, clearOnHideTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: clearOnHideForm(), translations: clearOnHideTranslations() }],
});
