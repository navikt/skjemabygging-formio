import { defineSpecMocks } from '@mocks/builders';
import { formLoadingForm, formLoadingTranslations } from './forms/formloading';

const paperDisabledForm = () => {
  const form = formLoadingForm();
  return { ...form, properties: { ...form.properties, subsequentSubmissionTypes: ['DIGITAL'] } };
};

export default defineSpecMocks({
  forms: [{ form: formLoadingForm(), translations: formLoadingTranslations() }],
  endpoints: {
    'formsApi.form': {
      'paper-disabled': { json: paperDisabledForm() },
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
