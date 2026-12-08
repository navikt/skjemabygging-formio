import { defineSpecMocks } from '@mocks/builders';
import { nestedConditionsForm, nestedConditionsTranslations } from './forms/nestedconditions';

export default defineSpecMocks({
  forms: [{ form: nestedConditionsForm(), translations: nestedConditionsTranslations() }],
});
