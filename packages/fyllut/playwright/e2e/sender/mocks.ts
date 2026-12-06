import { defineSpecMocks } from '@mocks/builders';
import { senderForm, senderTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: senderForm(), translations: senderTranslations() }],
});
