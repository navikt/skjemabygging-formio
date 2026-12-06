import { defineSpecMocks } from '@mocks/builders';
import { selectForm, selectTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: selectForm(), translations: selectTranslations() }],
});
