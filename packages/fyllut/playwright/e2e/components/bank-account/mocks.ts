import { defineSpecMocks } from '../../../../../../mocks/server/defineSpecMocks';
import { bankAccountForm, bankAccountTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: bankAccountForm(), translations: bankAccountTranslations() }],
});
