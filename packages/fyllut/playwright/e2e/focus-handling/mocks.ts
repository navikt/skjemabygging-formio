import { defineSpecMocks } from '@mocks/builders';
import { focusHandlingForm, focusHandlingTranslations } from './forms/focushandling';
import { errorFocusForm, errorFocusTranslations } from './forms/focushandlingerrorfocus';

export default defineSpecMocks({
  forms: [
    { form: focusHandlingForm(), translations: focusHandlingTranslations() },
    { form: errorFocusForm(), translations: errorFocusTranslations() },
  ],
});
