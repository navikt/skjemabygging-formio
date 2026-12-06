import { defineSpecMocks } from '@mocks/builders';
import { surnameForm, surnameTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: surnameForm(), translations: surnameTranslations() }],
});
