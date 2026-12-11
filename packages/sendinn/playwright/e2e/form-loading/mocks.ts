import { defineSpecMocks } from '@mocks/builders';
import { formLoadingForm, formLoadingTranslations } from './forms/formloading';

export default defineSpecMocks({
  forms: [{ form: formLoadingForm(), translations: formLoadingTranslations() }],
  endpoints: {
    'formsApi.form': {
      revision: (req, res) => {
        const form = formLoadingForm();
        const revision = Number(req.query.revision);
        res.status(200).json({ ...form, title: `${form.title} revision ${revision}`, revision });
      },
      unavailable: {
        status: 503,
        headers: { 'x-correlation-id': 'sendinn-form-upstream-error' },
        json: {
          errorCode: 'SERVICE_UNAVAILABLE',
          message: 'Forms service unavailable',
          correlationId: 'sendinn-form-upstream-error',
        },
      },
    },
  },
});
