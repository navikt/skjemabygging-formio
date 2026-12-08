import { defineSpecMocks } from '@mocks/builders';
import { emailForm, emailTranslations } from './forms/email';

export default defineSpecMocks({
  forms: [{ form: emailForm(), translations: emailTranslations() }],
});
