import type { SpecData } from '../../../types';
import { dataFetcherForm, dataFetcherTranslations } from './dataFetcherForm';

const specData: SpecData = {
  forms: [{ form: dataFetcherForm(), translations: dataFetcherTranslations() }],
};

export default specData;
