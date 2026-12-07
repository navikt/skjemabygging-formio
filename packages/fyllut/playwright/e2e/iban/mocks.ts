import { defineSpecMocks } from '@mocks/builders';
import { ibanForm, ibanTranslations } from './forms/iban';

export default defineSpecMocks({
  forms: [{ form: ibanForm(), translations: ibanTranslations() }],
});
