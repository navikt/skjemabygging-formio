import { defineSpecMocks } from '@mocks/builders';
import { yearForm, yearTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: yearForm(), translations: yearTranslations() }],
});
