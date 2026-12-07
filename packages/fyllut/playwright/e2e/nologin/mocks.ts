import { defineSpecMocks } from '@mocks/builders';
import { nologinYourInfoForm, nologinYourInfoTranslations } from './forms/nologin001';
import { nologinSubmissionForm } from './forms/nologinsubmission';

export default defineSpecMocks({
  forms: [
    { form: nologinSubmissionForm() },
    { form: nologinYourInfoForm(), translations: nologinYourInfoTranslations() },
  ],
});
