import { defineSpecMocks } from '@mocks/builders';
import { organizationNumberForm, organizationNumberTranslations } from './forms/organizationnumber';

export default defineSpecMocks({
  forms: [{ form: organizationNumberForm(), translations: organizationNumberTranslations() }],
});
