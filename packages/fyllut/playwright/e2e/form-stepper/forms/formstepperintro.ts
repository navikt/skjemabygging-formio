import { form, formProperties, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const formStepperIntroForm = () =>
  form({
    title: 'Form stepper intro navigation',
    formNumber: 'FORM-STEPPER-INTRO',
    path: 'formstepperintro',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt', validate: { required: true } })],
      }),
    ],
    properties: formProperties({ formNumber: 'FORM-STEPPER-INTRO', submissionTypes: ['PAPER'] }),
  });
const formStepperIntroTranslations = () => getMockTranslationsFromForm(formStepperIntroForm());

export { formStepperIntroForm, formStepperIntroTranslations };
