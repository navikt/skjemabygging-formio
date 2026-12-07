import { defineSpecMocks } from '@mocks/builders';
import {
  formStepperCheckConditionForm,
  formStepperCheckConditionTranslations,
  formStepperIntroForm,
  formStepperIntroTranslations,
} from './form';

export default defineSpecMocks({
  forms: [
    { form: formStepperIntroForm(), translations: formStepperIntroTranslations() },
    { form: formStepperCheckConditionForm(), translations: formStepperCheckConditionTranslations() },
  ],
  scenarios: {
    'two-activities': {
      'registerData.activities': {
        json: [
          { tekst: 'Aktivitet 1', id: 'activity1', type: 'BOUTGIFTER' },
          { tekst: 'Aktivitet 2', id: 'activity2', type: 'UTDANNING' },
        ],
      },
    },
  },
});
