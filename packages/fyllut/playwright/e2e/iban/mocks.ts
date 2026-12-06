import { defineSpecMocks } from '@mocks/builders';
import { ibanForm, ibanTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: ibanForm(), translations: ibanTranslations() }],
});
