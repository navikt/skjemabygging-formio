import { defineSpecMocks } from '@mocks/builders';
import { phoneNumberForm, phoneNumberTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: phoneNumberForm(), translations: phoneNumberTranslations() }],
});
