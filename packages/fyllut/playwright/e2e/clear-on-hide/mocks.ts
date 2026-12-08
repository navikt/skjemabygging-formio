import { defineSpecMocks } from '@mocks/builders';
import { clearOnHideForm, clearOnHideTranslations } from './forms/clearonhide';

export default defineSpecMocks({
  forms: [{ form: clearOnHideForm(), translations: clearOnHideTranslations() }],
});
