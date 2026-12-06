import { defineSpecMocks } from '@mocks/builders';
import { nationalIdentityNumberForm, nationalIdentityNumberTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: nationalIdentityNumberForm(), translations: nationalIdentityNumberTranslations() }],
});
