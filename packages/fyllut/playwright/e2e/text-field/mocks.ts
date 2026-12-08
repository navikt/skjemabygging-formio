import { defineSpecMocks } from '@mocks/builders';
import { textFieldForm, textFieldTranslations } from './forms/textfield';

export default defineSpecMocks({
  forms: [{ form: textFieldForm(), translations: textFieldTranslations() }],
});
