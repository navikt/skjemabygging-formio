import { defineSpecMocks } from '@mocks/builders';
import { attachmentsPageDigitalNoLoginForm } from './forms/attachmentspagedigitalnologin';
import { attachmentsPagePaperForm } from './forms/attachmentspagepaper';

export default defineSpecMocks({
  forms: [{ form: attachmentsPagePaperForm() }, { form: attachmentsPageDigitalNoLoginForm() }],
});
