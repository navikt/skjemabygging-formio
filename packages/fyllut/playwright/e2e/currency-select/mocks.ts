import { defineSpecMocks } from '@mocks/builders';
import { currencySelectForm, currencySelectTranslations } from './forms/currencyselect';

export default defineSpecMocks({
  forms: [{ form: currencySelectForm(), translations: currencySelectTranslations() }],
});
