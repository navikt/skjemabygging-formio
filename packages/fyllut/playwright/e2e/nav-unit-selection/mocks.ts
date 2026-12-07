import { defineSpecMocks } from '@mocks/builders';
import { navUnitSelectionForm, navUnitSelectionTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: navUnitSelectionForm(), translations: navUnitSelectionTranslations() }],
});
