import { defineSpecMocks } from '@mocks/builders';
import { navUnitSelectionForm, navUnitSelectionTranslations } from './forms/navunitselection';

export default defineSpecMocks({
  forms: [{ form: navUnitSelectionForm(), translations: navUnitSelectionTranslations() }],
});
