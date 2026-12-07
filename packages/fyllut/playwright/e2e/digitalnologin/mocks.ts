import { defineSpecMocks } from '@mocks/builders';
import {
  digitalNoLoginAttachmentPanelForm,
  digitalNoLoginAttachmentPanelTranslations,
  digitalNoLoginForm,
  digitalNoLoginTranslations,
} from './form';

export default defineSpecMocks({
  forms: [
    { form: digitalNoLoginAttachmentPanelForm(), translations: digitalNoLoginAttachmentPanelTranslations() },
    { form: digitalNoLoginForm(), translations: digitalNoLoginTranslations() },
  ],
  scenarios: {
    'upload-forbidden': {
      'innsending.uploadFile': { status: 403, json: { errorCode: 'FORBIDDEN' } },
    },
  },
});
