import { defineSpecMocks } from '@mocks/builders';
import { bankAccountForm, bankAccountTranslations } from './forms/bankaccount';

export default defineSpecMocks({
  forms: [{ form: bankAccountForm(), translations: bankAccountTranslations() }],
});
