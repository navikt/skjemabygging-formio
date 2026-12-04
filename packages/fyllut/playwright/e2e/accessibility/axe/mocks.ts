import { defineSpecMocks } from '@mocks/builders';
import { axeForm, axeTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: axeForm(), translations: axeTranslations() }],
});
