import { email, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const emailForm = () => {
  const formNumber = 'email';

  return form({
    title: 'Email component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          email({
            label: 'E-post',
            key: 'epost',
          }),
          email({
            label: 'E-post med beskrivelse',
            key: 'epostmedbeskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          email({
            label: 'E-post påkrevd',
            key: 'epostpakrevd',
            validate: {
              required: true,
            },
          }),
          email({
            label: 'E-post ikke påkrevd',
            key: 'epostikkepakrevd',
            validate: {
              required: false,
            },
          }),
        ],
      }),
    ],
  });
};

const emailTranslations = () => getMockTranslationsFromForm(emailForm());

export { emailForm, emailTranslations };
