import {
  address,
  attachment,
  checkbox,
  email,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  radio,
  sender,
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
    ],
    properties: formProperties({ formNumber: 'SUPPORTED-CHARS-FIELDS', submissionTypes: ['PAPER'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const supportedCharsFieldsTranslations = () => getMockTranslationsFromForm(supportedCharsFieldsForm());

const supportedCharsNestedForm = () =>
  form({
    title: 'Supported characters nested conditional',
    formNumber: 'SUPPORTED-CHARS-NESTED',
    path: 'supportedcharactersnested',
    components: [
      panel({
        key: 'details',
        title: 'Details',
        components: [
          checkbox({ key: 'rootToggle', label: 'Root toggle' }),
          checkbox({
            key: 'includeExpenseDetails',
            label: 'Include expense details',
            conditional: { show: true, when: 'rootToggle', eq: 'true' },
          }),
          textField({
            key: 'expenseDetails',
            label: 'Expense details',
            conditional: { show: true, when: 'includeExpenseDetails', eq: 'true' },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'SUPPORTED-CHARS-NESTED', submissionTypes: ['DIGITAL'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const supportedCharsNestedTranslations = () => getMockTranslationsFromForm(supportedCharsNestedForm());

const supportedCharsSenderForm = () =>
  form({
    title: 'Supported characters sender',
    formNumber: 'SUPPORTED-CHARS-SENDER',
    path: 'supportedcharacterssender',
    components: [
      panel({
        title: 'Velg avsenderpanel',
        components: [
          radio({
            label: 'Velg avsenderpanel',
            key: 'senderPanelSelection',
            defaultValue: 'person',
            validate: { required: false },
            values: [{ label: 'Person', value: 'person' }],
          }),
        ],
      }),
      panel({
        title: 'Person',
        conditional: { show: true, when: 'senderPanelSelection', eq: 'person' },
        components: [sender({ label: 'Mottaker (person)', key: 'mottakerPerson', senderRole: 'person' })],
      }),
    ],
    properties: formProperties({ formNumber: 'SUPPORTED-CHARS-SENDER', submissionTypes: ['PAPER'] }),
  });

const supportedCharsSenderTranslations = () => getMockTranslationsFromForm(supportedCharsSenderForm());

const supportedCharsAttachmentForm = () =>
  form({
    title: 'Supported characters attachment',
    formNumber: 'SUPPORTED-CHARS-ATTACHMENT',
    path: 'supportedcharactersattachment',
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [],
      }),
      panel({
        key: 'vedlegg',
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            key: 'annenDokumentasjonUploadOnly',
            attachmentType: 'other',
            label: 'Annen dokumentasjon upload-only',
            validate: { required: true },
            attachmentValues: {
              leggerVedNaa: { enabled: true },
              nei: { enabled: false },
            },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'SUPPORTED-CHARS-ATTACHMENT', submissionTypes: ['DIGITAL'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const supportedCharsAttachmentTranslations = () => getMockTranslationsFromForm(supportedCharsAttachmentForm());

export {
  supportedCharsAttachmentForm,
  supportedCharsAttachmentTranslations,
  supportedCharsFieldsForm,
  supportedCharsFieldsTranslations,
  supportedCharsNestedForm,
  supportedCharsNestedTranslations,
  supportedCharsSenderForm,
  supportedCharsSenderTranslations,
};
