import { defineSpecMocks } from '@mocks/builders';
import { textFieldForm, textFieldTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: textFieldForm(), translations: textFieldTranslations() }],
});
