import { defineSpecMocks } from '@mocks/builders';
import { formGroupForm, formGroupTranslations } from './forms/formgroup';
import { formGroupNestedForm, formGroupNestedTranslations } from './forms/formgroupnested';

export default defineSpecMocks({
  forms: [
    { form: formGroupForm(), translations: formGroupTranslations() },
    { form: formGroupNestedForm(), translations: formGroupNestedTranslations() },
  ],
});
