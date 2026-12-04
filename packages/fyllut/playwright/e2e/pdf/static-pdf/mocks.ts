import { defineSpecMocks } from '../../../../../../mocks/server/defineSpecMocks';
import ettersendingCoverPageBody from './ettersending-cover-page-body.json';
import { staticPdfForm, staticPdfTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: staticPdfForm(), translations: staticPdfTranslations() }],
  scenarios: {
    ettersending: {
      'proxy.foersteside': { expectBody: { body: ettersendingCoverPageBody } },
    },
  },
});
