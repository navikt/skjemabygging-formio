import { defineSpecMocks } from '@mocks/builders';
import { errorSummaryForm, errorSummaryTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: errorSummaryForm(), translations: errorSummaryTranslations() }],
});
