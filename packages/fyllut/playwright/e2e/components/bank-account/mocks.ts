import { defineSpecMocks } from '@mocks/builders';
import { bankAccountForm, bankAccountTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: bankAccountForm(), translations: bankAccountTranslations() }],
});
