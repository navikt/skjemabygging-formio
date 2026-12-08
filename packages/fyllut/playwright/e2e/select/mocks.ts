import { defineSpecMocks } from '@mocks/builders';
import { selectForm, selectTranslations } from './forms/select';

export default defineSpecMocks({
  forms: [{ form: selectForm(), translations: selectTranslations() }],
});
