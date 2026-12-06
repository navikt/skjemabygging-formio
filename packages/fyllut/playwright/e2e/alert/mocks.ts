import { defineSpecMocks } from '@mocks/builders';
import { alertForm, alertTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: alertForm(), translations: alertTranslations() }],
});
