import { defineSpecMocks } from '@mocks/builders';
import { countrySelectForm, countrySelectTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: countrySelectForm(), translations: countrySelectTranslations() }],
});
