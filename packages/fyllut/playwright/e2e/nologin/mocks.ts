import { defineSpecMocks } from '@mocks/builders';
import { nologinYourInfoForm, nologinYourInfoTranslations } from './forms/nologin001';
import { nologinSubmissionForm } from './forms/nologinsubmission';

// innsending-api answers with this error code when nologin is switched off.
const temporarilyUnavailable = {
  status: 503,
  json: { message: 'NOLOGIN is not available', errorCode: 'temporarilyUnavailable' },
};

export default defineSpecMocks({
  forms: [
    { form: nologinSubmissionForm() },
    { form: nologinYourInfoForm(), translations: nologinYourInfoTranslations() },
  ],
  endpoints: {
    'innsending.uploadFile': { 'temporarily-unavailable': temporarilyUnavailable },
    'innsending.submitNologin': { 'temporarily-unavailable': temporarilyUnavailable },
  },
});
