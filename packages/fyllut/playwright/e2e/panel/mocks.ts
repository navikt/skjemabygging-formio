import { defineSpecMocks } from '@mocks/builders';
import { panelForm, panelTranslations } from './forms/panel';

export default defineSpecMocks({
  forms: [{ form: panelForm(), translations: panelTranslations() }],
});
