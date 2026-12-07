import { defineSpecMocks } from '@mocks/builders';
import { surnameForm, surnameTranslations } from './forms/surname';

export default defineSpecMocks({
  forms: [{ form: surnameForm(), translations: surnameTranslations() }],
});
