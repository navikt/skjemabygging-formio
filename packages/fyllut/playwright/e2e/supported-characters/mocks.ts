import { defineSpecMocks } from '@mocks/builders';
import {
  supportedCharsAttachmentForm,
  supportedCharsAttachmentTranslations,
} from './forms/supportedcharactersattachment';
import { supportedCharsFieldsForm, supportedCharsFieldsTranslations } from './forms/supportedcharactersfields';
import { supportedCharsNestedForm, supportedCharsNestedTranslations } from './forms/supportedcharactersnested';
import { supportedCharsSenderForm, supportedCharsSenderTranslations } from './forms/supportedcharacterssender';

export default defineSpecMocks({
  forms: [
    { form: supportedCharsFieldsForm(), translations: supportedCharsFieldsTranslations() },
    { form: supportedCharsNestedForm(), translations: supportedCharsNestedTranslations() },
    { form: supportedCharsSenderForm(), translations: supportedCharsSenderTranslations() },
    { form: supportedCharsAttachmentForm(), translations: supportedCharsAttachmentTranslations() },
  ],
});
