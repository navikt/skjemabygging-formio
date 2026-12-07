import { defineSpecMocks } from '@mocks/builders';
import { attachmentForm, attachmentTranslations } from './forms/attachment';
import { attachmentUploadOnlyForm, attachmentUploadOnlyTranslations } from './forms/attachmentuploadonly';

export default defineSpecMocks({
  forms: [
    { form: attachmentForm(), translations: attachmentTranslations() },
    { form: attachmentUploadOnlyForm(), translations: attachmentUploadOnlyTranslations() },
  ],
});
