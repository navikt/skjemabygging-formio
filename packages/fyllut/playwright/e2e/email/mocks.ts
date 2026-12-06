import { defineSpecMocks } from '@mocks/builders';
import { emailForm, emailTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: emailForm(), translations: emailTranslations() }],
});
