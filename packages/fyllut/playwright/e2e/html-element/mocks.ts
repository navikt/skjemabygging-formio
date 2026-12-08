import { defineSpecMocks } from '@mocks/builders';
import { htmlElementForm, htmlElementTranslations } from './forms/htmlelement';

export default defineSpecMocks({
  forms: [{ form: htmlElementForm(), translations: htmlElementTranslations() }],
});
