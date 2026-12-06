import { defineSpecMocks } from '@mocks/builders';
import {
  attachmentForm,
  attachmentTranslations,
  attachmentUploadOnlyForm,
  attachmentUploadOnlyTranslations,
} from './form';

export default defineSpecMocks({
  forms: [
    { form: attachmentForm(), translations: attachmentTranslations() },
    { form: attachmentUploadOnlyForm(), translations: attachmentUploadOnlyTranslations() },
  ],
});
