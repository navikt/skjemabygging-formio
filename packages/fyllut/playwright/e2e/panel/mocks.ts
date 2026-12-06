import { defineSpecMocks } from '@mocks/builders';
import { panelForm, panelTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: panelForm(), translations: panelTranslations() }],
});
