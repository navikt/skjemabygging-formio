import { defineSpecMocks } from '@mocks/builders';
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
  },
});
