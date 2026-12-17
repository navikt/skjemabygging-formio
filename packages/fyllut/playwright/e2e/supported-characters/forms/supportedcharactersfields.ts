import {
  address,
  email,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  phoneNumber,
  surname,
  textArea,
  textField,
} from '@mocks/builders/form';

const supportedCharsFieldsForm = () =>
  form({
    title: 'Supported characters fields',
    formNumber: 'SUPPORTED-CHARS-FIELDS',
    path: 'supportedcharactersfields',
    components: [
      panel({
        key: 'textfield',
        title: 'Tekstfelt',
        components: [textField({ label: 'Tekstfelt ikke påkrevd', validate: { required: false } })],
      }),
      panel({
        key: 'textarea',
        title: 'Tekstområde',
        components: [textArea({ label: 'Tekstområde ikke påkrevd', validate: { required: false } })],
      }),
      panel({
        key: 'surname',
        title: 'Etternavn',
        components: [surname({ label: 'Etternavn ikke påkrevd', validate: { required: false } })],
      }),
      panel({
        key: 'address',
        title: 'Norsk adresse',
        components: [address({ key: 'adresse', label: 'Adresse', validate: { required: false } })],
      }),
      panel({
        key: 'email',
        title: 'E-post',
        components: [email({ label: 'E-post ikke påkrevd', validate: { required: false } })],
      }),
      panel({
        key: 'phone',
        title: 'Telefonnummer',
        components: [
          phoneNumber({
            label: 'Telefonnummer ikke påkrevd',
            showAreaCode: true,
            validate: { required: false },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'SUPPORTED-CHARS-FIELDS', submissionTypes: ['PAPER'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const supportedCharsFieldsTranslations = () => getMockTranslationsFromForm(supportedCharsFieldsForm());

export { supportedCharsFieldsForm, supportedCharsFieldsTranslations };
