import { iban, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const ibanForm = () => {
  const formNumber = 'iban';

  return form({
    title: 'IBAN component test form',
    formNumber: formNumber,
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

const ibanTranslations = () => {
  return getMockTranslationsFromForm(ibanForm());
};

export { ibanForm, ibanTranslations };
