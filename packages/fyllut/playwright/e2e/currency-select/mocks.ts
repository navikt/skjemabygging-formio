import { defineSpecMocks } from '@mocks/builders';
import { currencySelectForm, currencySelectTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: currencySelectForm(), translations: currencySelectTranslations() }],
});
