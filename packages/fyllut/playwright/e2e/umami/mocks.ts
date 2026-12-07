import { defineSpecMocks } from '@mocks/builders';
import { umamiNologinForm, umamiNoneForm, umamiNoneTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: umamiNologinForm() }, { form: umamiNoneForm(), translations: umamiNoneTranslations() }],
});
