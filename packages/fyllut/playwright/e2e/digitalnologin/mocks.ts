import { defineSpecMocks } from '@mocks/builders';
import {
  digitalNoLoginAttachmentPanelForm,
  digitalNoLoginAttachmentPanelTranslations,
} from './forms/digitalnologinattachmentpanel';
import { digitalNoLoginForm, digitalNoLoginTranslations } from './forms/digitalnologindigitalnologin';

export default defineSpecMocks({
  forms: [
    { form: digitalNoLoginAttachmentPanelForm(), translations: digitalNoLoginAttachmentPanelTranslations() },
    { form: digitalNoLoginForm(), translations: digitalNoLoginTranslations() },
  ],
});
