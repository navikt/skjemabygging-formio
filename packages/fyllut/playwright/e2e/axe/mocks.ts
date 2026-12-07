import { defineSpecMocks } from '@mocks/builders';
import { axeForm, axeTranslations } from './forms/axe';

export default defineSpecMocks({
  forms: [{ form: axeForm(), translations: axeTranslations() }],
});
