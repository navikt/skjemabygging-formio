import { defineSpecMocks } from '@mocks/builders';
import { initialSubmissionValuesForm, initialSubmissionValuesTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: initialSubmissionValuesForm(), translations: initialSubmissionValuesTranslations() }],
});
