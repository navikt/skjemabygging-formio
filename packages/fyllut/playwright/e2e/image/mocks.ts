import { defineSpecMocks } from '@mocks/builders';
import { imageForm, imageTranslations } from './forms/image';

export default defineSpecMocks({
  forms: [{ form: imageForm(), translations: imageTranslations() }],
});
