import { panel, phoneNumber } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const phoneNumberForm = () => {
  const formNumber = 'phonenumber';

  return form({
    title: 'PhoneNumber component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          phoneNumber({
            label: 'Telefonnummer',
            showAreaCode: false,
          }),
          phoneNumber({
            label: 'Telefonnummer med landkode',
            showAreaCode: true,
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          phoneNumber({
            label: 'Telefonnummer påkrevd',
            showAreaCode: false,
            validate: { required: true },
          }),
          phoneNumber({
            label: 'Telefonnummer ikke påkrevd',
            showAreaCode: false,
            validate: { required: false },
          }),
          phoneNumber({
            label: 'Telefonnummer landkode påkrevd',
            showAreaCode: true,
            validate: { required: true },
          }),
          phoneNumber({
            label: 'Telefonnummer landkode ikke påkrevd',
            showAreaCode: true,
            validate: { required: false },
          }),
        ],
      }),
    ],
  });
};

const phoneNumberTranslations = () => {
  const translations = getMockTranslationsFromForm(phoneNumberForm());

  return {
    ...translations,
    data: {
      ...translations.data,
      i18n: {
        ...translations.data.i18n,
        Telefonnummer: 'Telefonnummer (en)',
      },
    },
  };
};

export { phoneNumberForm, phoneNumberTranslations };
