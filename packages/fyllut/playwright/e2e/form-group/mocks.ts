import { defineSpecMocks } from '@mocks/builders';
import { formGroupForm, formGroupNestedForm, formGroupNestedTranslations, formGroupTranslations } from './form';

export default defineSpecMocks({
  forms: [
    { form: formGroupForm(), translations: formGroupTranslations() },
    { form: formGroupNestedForm(), translations: formGroupNestedTranslations() },
  ],
});
