import { defineSpecMocks } from '@mocks/builders';
import { currencyForm, currencyTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: currencyForm(), translations: currencyTranslations() }],
});
