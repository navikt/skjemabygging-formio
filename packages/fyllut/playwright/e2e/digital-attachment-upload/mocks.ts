import { defineSpecMocks } from '@mocks/builders';
import { digitalAttachmentUploadForm, digitalAttachmentUploadTranslations } from './forms/digitalattachmentupload';

export default defineSpecMocks({
  forms: [{ form: digitalAttachmentUploadForm(), translations: digitalAttachmentUploadTranslations() }],
});
