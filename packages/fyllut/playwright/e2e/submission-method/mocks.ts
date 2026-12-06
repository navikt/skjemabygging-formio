import { defineSpecMocks } from '@mocks/builders';
import { submissionMethodForm, submissionMethodTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: submissionMethodForm(), translations: submissionMethodTranslations() }],
});
