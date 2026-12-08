import { defineSpecMocks } from '@mocks/builders';
import { addressForm, addressTranslations } from './forms/address';

export default defineSpecMocks({
  forms: [{ form: addressForm(), translations: addressTranslations() }],
});
