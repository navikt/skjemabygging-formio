import { defineSpecMocks } from '@mocks/builders';
import { firstNameForm, firstNameTranslations } from './forms/firstname';

export default defineSpecMocks({
  forms: [{ form: firstNameForm(), translations: firstNameTranslations() }],
});
