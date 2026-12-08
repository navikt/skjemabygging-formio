import { firstName, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const firstNameForm = () => {
  const formNumber = 'firstname';

  return form({
    title: 'FirstName component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          firstName({
            label: 'Fornavn',
          }),
          firstName({
            label: 'Fornavn med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          firstName({
            label: 'Fornavn påkrevd',
            validate: {
              required: true,
            },
          }),
          firstName({
            label: 'Fornavn ikke påkrevd',
            validate: {
              required: false,
            },
          }),
        ],
      }),
    ],
  });
};

const firstNameTranslations = () => getMockTranslationsFromForm(firstNameForm());

export { firstNameForm, firstNameTranslations };
