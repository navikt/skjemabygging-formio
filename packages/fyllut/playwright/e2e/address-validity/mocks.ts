import { defineSpecMocks } from '@mocks/builders';
import { addressValidityForm, addressValidityTranslations } from './forms/addressvalidity';

export default defineSpecMocks({
  forms: [{ form: addressValidityForm(), translations: addressValidityTranslations() }],
});
