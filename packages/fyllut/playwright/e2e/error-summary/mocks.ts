import { defineSpecMocks } from '@mocks/builders';
import { errorSummaryForm, errorSummaryTranslations } from './forms/errorsummary';

export default defineSpecMocks({
  forms: [{ form: errorSummaryForm(), translations: errorSummaryTranslations() }],
});
