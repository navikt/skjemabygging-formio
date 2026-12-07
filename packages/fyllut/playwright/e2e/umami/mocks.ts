import { defineSpecMocks } from '@mocks/builders';
import { umamiNologinForm } from './forms/umaminologin';
import { umamiNoneForm, umamiNoneTranslations } from './forms/umaminone';

export default defineSpecMocks({
  forms: [{ form: umamiNologinForm() }, { form: umamiNoneForm(), translations: umamiNoneTranslations() }],
});
