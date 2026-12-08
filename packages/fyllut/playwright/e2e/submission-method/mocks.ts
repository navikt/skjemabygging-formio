import { defineSpecMocks } from '@mocks/builders';
import { submissionMethodForm, submissionMethodTranslations } from './forms/submissionmethod';

export default defineSpecMocks({
  forms: [{ form: submissionMethodForm(), translations: submissionMethodTranslations() }],
});
