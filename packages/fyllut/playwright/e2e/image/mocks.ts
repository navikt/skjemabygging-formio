import { defineSpecMocks } from '@mocks/builders';
import { imageForm, imageTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: imageForm(), translations: imageTranslations() }],
});
