import { defineSpecMocks } from '@mocks/builders';
import { nestedConditionsForm, nestedConditionsTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: nestedConditionsForm(), translations: nestedConditionsTranslations() }],
});
