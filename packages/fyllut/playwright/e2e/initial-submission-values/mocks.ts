import { defineSpecMocks } from '@mocks/builders';
import { initialSubmissionValuesForm, initialSubmissionValuesTranslations } from './forms/initialsubmissionvalues';

export default defineSpecMocks({
  forms: [{ form: initialSubmissionValuesForm(), translations: initialSubmissionValuesTranslations() }],
});
