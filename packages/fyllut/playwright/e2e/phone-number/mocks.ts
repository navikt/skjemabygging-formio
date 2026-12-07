import { defineSpecMocks } from '@mocks/builders';
import { phoneNumberForm, phoneNumberTranslations } from './forms/phonenumber';

export default defineSpecMocks({
  forms: [{ form: phoneNumberForm(), translations: phoneNumberTranslations() }],
});
