import { defineSpecMocks } from '@mocks/builders';
import { yearForm, yearTranslations } from './forms/year';

export default defineSpecMocks({
  forms: [{ form: yearForm(), translations: yearTranslations() }],
});
