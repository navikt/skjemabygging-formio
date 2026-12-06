import { defineSpecMocks } from '@mocks/builders';
import { accordionForm, accordionTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: accordionForm(), translations: accordionTranslations() }],
});
