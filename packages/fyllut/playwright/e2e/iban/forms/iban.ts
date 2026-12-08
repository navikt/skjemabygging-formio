import { form, getMockTranslationsFromForm, iban, panel } from '@mocks/builders/form';

const ibanForm = () => {
  const formNumber = 'iban';

  return form({
    title: 'IBAN component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          iban({
            label: 'IBAN',
          }),
          iban({
            label: 'IBAN med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          iban({
            label: 'IBAN påkrevd',
            validate: {
              required: true,
            },
          }),
          iban({
            label: 'IBAN ikke påkrevd',
            validate: {
              required: false,
            },
          }),
        ],
      }),
    ],
  });
};

const ibanTranslations = () => getMockTranslationsFromForm(ibanForm());

export { ibanForm, ibanTranslations };
