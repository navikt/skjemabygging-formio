import { defineSpecMocks } from '@mocks/builders';
import { addressValidityForm, addressValidityTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: addressValidityForm(), translations: addressValidityTranslations() }],
});
