import { defineSpecMocks } from '@mocks/builders';
import { coverPagePdf } from './expected';
import { downloadForm, downloadTranslations } from './forms/download';

const withProperties = (properties: Record<string, unknown>) => {
  const form = downloadForm();
  return { ...form, properties: { ...form.properties, ...properties } };
};

export default defineSpecMocks({
  forms: [{ form: downloadForm(), translations: downloadTranslations() }],
  endpoints: {
    'formsApi.form': {
      'forced-unit': { json: withProperties({ enhetMaVelgesVedPapirInnsending: true }) },
      'hidden-user-type': { json: withProperties({ hideUserTypes: true }) },
    },
    'proxy.foersteside': {
      // The default response is not a PDF. The spec compares the downloaded bytes with this file.
      pdf: { json: { foersteside: coverPagePdf.toString('base64'), loepenummer: '0001' } },
    },
  },
});
