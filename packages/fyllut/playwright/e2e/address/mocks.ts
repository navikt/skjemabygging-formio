import { defineSpecMocks } from '@mocks/builders';
import { addressForm, addressTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: addressForm(), translations: addressTranslations() }],
});
