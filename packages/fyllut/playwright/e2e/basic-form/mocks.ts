import { defineSpecMocks } from '@mocks/builders';
import { basicForm, basicFormTranslations } from './forms/basicform';
import { basicFormCustomComps, basicFormCustomCompsTranslations } from './forms/basicformcustomcomps';
import {
  basicFormCustomCompsDataGrid,
  basicFormCustomCompsDataGridTranslations,
} from './forms/basicformcustomcompsdatagrid';

export default defineSpecMocks({
  forms: [
    { form: basicForm(), translations: basicFormTranslations() },
    { form: basicFormCustomComps(), translations: basicFormCustomCompsTranslations() },
    { form: basicFormCustomCompsDataGrid(), translations: basicFormCustomCompsDataGridTranslations() },
  ],
});
