import { defineSpecMocks } from '../../../../../../mocks/server/defineSpecMocks';
import { axeForm, axeTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: axeForm(), translations: axeTranslations() }],
});
