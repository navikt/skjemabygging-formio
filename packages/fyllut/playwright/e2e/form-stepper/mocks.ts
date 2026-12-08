import { defineSpecMocks } from '@mocks/builders';
import {
  formStepperCheckConditionForm,
  formStepperCheckConditionTranslations,
} from './forms/formsteppercheckcondition';
import { formStepperIntroForm, formStepperIntroTranslations } from './forms/formstepperintro';

export default defineSpecMocks({
  forms: [
    { form: formStepperIntroForm(), translations: formStepperIntroTranslations() },
    { form: formStepperCheckConditionForm(), translations: formStepperCheckConditionTranslations() },
  ],
  endpoints: {
    'registerData.activities': {
      'two-activities': {
        json: [
          { tekst: 'Aktivitet 1', id: 'activity1', type: 'BOUTGIFTER' },
          { tekst: 'Aktivitet 2', id: 'activity2', type: 'UTDANNING' },
        ],
      },
    },
  },
});
