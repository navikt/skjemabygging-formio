import { defineSpecMocks } from '@mocks/builders';
import { themeForm, themeTranslations } from './forms/theme';

export default defineSpecMocks({
  forms: [{ form: themeForm(), translations: themeTranslations() }],
});
