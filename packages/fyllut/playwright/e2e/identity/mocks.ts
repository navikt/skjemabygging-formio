import { defineSpecMocks } from '@mocks/builders';
import { identityForm, identityTranslations } from './forms/identity';

export default defineSpecMocks({
  forms: [{ form: identityForm(), translations: identityTranslations() }],
});
