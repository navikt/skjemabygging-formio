import { defineSpecMocks } from '@mocks/builders';
import { htmlElementForm, htmlElementTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: htmlElementForm(), translations: htmlElementTranslations() }],
});
