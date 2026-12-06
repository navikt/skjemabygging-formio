import { defineSpecMocks } from '@mocks/builders';
import { organizationNumberForm, organizationNumberTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: organizationNumberForm(), translations: organizationNumberTranslations() }],
});
