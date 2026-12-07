import { defineSpecMocks } from '@mocks/builders';
import {
  supportedCharsAttachmentForm,
  supportedCharsAttachmentTranslations,
  supportedCharsFieldsForm,
  supportedCharsFieldsTranslations,
  supportedCharsNestedForm,
  supportedCharsNestedTranslations,
  supportedCharsSenderForm,
  supportedCharsSenderTranslations,
} from './form';

export default defineSpecMocks({
  forms: [
    { form: supportedCharsFieldsForm(), translations: supportedCharsFieldsTranslations() },
    { form: supportedCharsNestedForm(), translations: supportedCharsNestedTranslations() },
    { form: supportedCharsSenderForm(), translations: supportedCharsSenderTranslations() },
    { form: supportedCharsAttachmentForm(), translations: supportedCharsAttachmentTranslations() },
  ],
});
