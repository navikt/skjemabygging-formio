import { form, formProperties, getMockTranslationsFromForm, panel, radio, sender } from '@mocks/builders/form';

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

export { supportedCharsSenderForm, supportedCharsSenderTranslations };
