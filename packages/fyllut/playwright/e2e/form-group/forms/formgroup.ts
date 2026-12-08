import { form, formGroup, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const formGroupForm = () => {
  const formNumber = 'formgroup';

  return form({
    title: 'FormGroup component test form',
    formNumber,
    path: 'formgroup',
    components: [
      panel({
        title: 'Visning',
        components: [
          formGroup({
            label: 'Skjemagruppe',
            key: 'skjemagruppe1',
            components: [textField({ label: 'Tekstfelt i gruppe' })],
          }),
          formGroup({
            label: 'Skjemagruppe med beskrivelse',
            key: 'skjemagruppe2',
            description: '<p>Dette er en beskrivelse av gruppen</p>',
            components: [textField({ label: 'Tekstfelt i gruppe med beskrivelse' })],
          }),
        ],
      }),
    ],
  });
};

const formGroupTranslations = () => getMockTranslationsFromForm(formGroupForm());

export { formGroupForm, formGroupTranslations };
