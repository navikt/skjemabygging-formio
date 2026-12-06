import { defineSpecMocks } from '@mocks/builders';
import { textAreaForm, textAreaTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: textAreaForm(), translations: textAreaTranslations() }],
});
