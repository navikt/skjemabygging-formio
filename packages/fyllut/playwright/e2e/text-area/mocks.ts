import { defineSpecMocks } from '@mocks/builders';
import { textAreaForm, textAreaTranslations } from './forms/textarea';

export default defineSpecMocks({
  forms: [{ form: textAreaForm(), translations: textAreaTranslations() }],
});
