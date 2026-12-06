import { defineSpecMocks } from '@mocks/builders';
import { firstNameForm, firstNameTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: firstNameForm(), translations: firstNameTranslations() }],
});
