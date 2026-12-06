import { defineSpecMocks } from '@mocks/builders';
import {
  basicForm,
  basicFormCustomComps,
  basicFormCustomCompsDataGrid,
  basicFormCustomCompsDataGridTranslations,
  basicFormCustomCompsTranslations,
  basicFormTranslations,
} from './form';

export default defineSpecMocks({
  forms: [
    { form: basicForm(), translations: basicFormTranslations() },
    { form: basicFormCustomComps(), translations: basicFormCustomCompsTranslations() },
    { form: basicFormCustomCompsDataGrid(), translations: basicFormCustomCompsDataGridTranslations() },
  ],
});
