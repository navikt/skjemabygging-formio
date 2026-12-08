import { defineSpecMocks } from '@mocks/builders';
import { currencyForm, currencyTranslations } from './forms/currency';

export default defineSpecMocks({
  forms: [{ form: currencyForm(), translations: currencyTranslations() }],
});
