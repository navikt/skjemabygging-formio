import { defineSpecMocks } from '@mocks/builders';
import { identityForm, identityTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: identityForm(), translations: identityTranslations() }],
});
