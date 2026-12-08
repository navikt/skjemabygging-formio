import { checkbox, dataGrid, form, getMockTranslationsFromForm, panel, phoneNumber } from '@mocks/builders/form';

const phoneNumberForm = () => {
  const formNumber = 'phonenumber';

  return form({
    title: 'PhoneNumber component test form',
    formNumber,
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
      panel({
        key: 'telefonnummerOgDatagrid',
        title: 'Telefonnummer og datagrid',
        components: [
          phoneNumber({
            key: 'telefonnummerUtenforDatagrid',
            label: 'Telefonnummer utenfor datagrid',
            showAreaCode: true,
            validate: { required: false },
          }),
          dataGrid({
            key: 'datagrid',
            label: 'Repeterende data',
            validate: { required: false },
            components: [
              phoneNumber({
                key: 'telefonnummerInniDatagrid',
                label: 'Telefonnummer inni datagrid',
                showAreaCode: true,
                validate: { required: false },
              }),
            ],
          }),
        ],
      }),
      panel({
        key: 'valideringAvSkjultTelefonnummer',
        title: 'Validering av skjult telefonnummer',
        components: [
          phoneNumber({
            conditional: {
              show: false,
              when: 'harIkkeTelefonnummer',
              eq: 'true',
            },
            key: 'skjultTelefonnummer',
            label: 'Skjult telefonnummer',
            validate: { required: true, minLength: 8 },
          }),
          checkbox({
            defaultValue: false,
            key: 'harIkkeTelefonnummer',
            label: 'Har ikke telefonnummer',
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
