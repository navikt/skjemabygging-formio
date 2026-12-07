import { defineSpecMocks } from '@mocks/builders';
import { dataFetcherForm, dataFetcherTranslations } from './forms/datafetcher';

export default defineSpecMocks({
  forms: [{ form: dataFetcherForm(), translations: dataFetcherTranslations() }],
});
