import { defineSpecMocks } from '@mocks/builders';
import { accordionForm, accordionTranslations } from './forms/accordion';

export default defineSpecMocks({
  forms: [{ form: accordionForm(), translations: accordionTranslations() }],
});
