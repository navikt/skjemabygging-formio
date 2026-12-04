import { accountNumber, form, getMockTranslationsFromForm, panel } from '../../../../../../mocks/mocks/form-builder';

const bankAccountForm = () => {
  const formNumber = 'bankaccount';

  return form({
    title: 'BankAccount component test form',
    formNumber: formNumber,
    path: 'componentsbankaccount',
    components: [
      panel({
        title: 'Visning',
        components: [
          accountNumber({
            label: 'Kontonummer',
          }),
          accountNumber({
            label: 'Kontonummer med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          accountNumber({
            label: 'Kontonummer påkrevd',
            validate: {
              required: true,
              custom: 'valid = instance.validateAccountNumber(input)',
            },
          }),
          accountNumber({
            label: 'Kontonummer ikke påkrevd',
            validate: {
              required: false,
              custom: 'valid = instance.validateAccountNumber(input)',
            },
          }),
        ],
      }),
    ],
  });
};

const bankAccountTranslations = () => {
  return getMockTranslationsFromForm(bankAccountForm());
};

export { bankAccountForm, bankAccountTranslations };
