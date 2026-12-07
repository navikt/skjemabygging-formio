import { defineSpecMocks } from '@mocks/builders';
import { countrySelectForm, countrySelectTranslations } from './forms/countryselect';

export default defineSpecMocks({
  forms: [{ form: countrySelectForm(), translations: countrySelectTranslations() }],
});
