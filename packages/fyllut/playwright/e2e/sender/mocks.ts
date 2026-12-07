import { defineSpecMocks } from '@mocks/builders';
import { senderForm, senderTranslations } from './forms/sender';

export default defineSpecMocks({
  forms: [{ form: senderForm(), translations: senderTranslations() }],
});
