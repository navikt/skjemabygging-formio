import { defineSpecMocks } from '@mocks/builders';
import { alertForm, alertTranslations } from './forms/alert';

export default defineSpecMocks({
  forms: [{ form: alertForm(), translations: alertTranslations() }],
});
