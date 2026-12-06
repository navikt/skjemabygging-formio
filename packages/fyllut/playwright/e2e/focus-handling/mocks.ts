import { defineSpecMocks } from '@mocks/builders';
import { errorFocusForm, errorFocusTranslations, focusHandlingForm, focusHandlingTranslations } from './form';

export default defineSpecMocks({
  forms: [
    { form: focusHandlingForm(), translations: focusHandlingTranslations() },
    { form: errorFocusForm(), translations: errorFocusTranslations() },
  ],
});
