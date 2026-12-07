import { defineSpecMocks } from '@mocks/builders';
import { nationalIdentityNumberForm, nationalIdentityNumberTranslations } from './forms/nationalidentitynumber';

export default defineSpecMocks({
  forms: [{ form: nationalIdentityNumberForm(), translations: nationalIdentityNumberTranslations() }],
});
