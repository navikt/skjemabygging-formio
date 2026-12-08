import { form, formProperties, getMockTranslationsFromForm, panel, radio, sender } from '@mocks/builders/form';

const receiptSurveysNoLoginForm = () =>
  form({
    title: 'Receipt surveys nologin form',
    formNumber: 'RECEIPT-SURVEYS-NOLOGIN',
    path: 'receiptsurveysnologin',
    components: [
      panel({
        title: 'Velg avsenderpanel',
        components: [
          radio({
            label: 'Velg avsenderpanel',
            key: 'senderPanelSelection',
            defaultValue: 'organization',
            validate: { required: false },
            values: [{ label: 'Organisasjon', value: 'organization' }],
          }),
        ],
      }),
      panel({
        title: 'Organisasjon',
        components: [
          sender({
            label: 'Mottaker (organisasjon)',
            key: 'mottakerOrganisasjon',
            senderRole: 'organization',
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'RECEIPT-SURVEYS-NOLOGIN', submissionTypes: ['DIGITAL_NO_LOGIN'] }),
  });

const receiptSurveysNoLoginTranslations = () => getMockTranslationsFromForm(receiptSurveysNoLoginForm());

export { receiptSurveysNoLoginForm, receiptSurveysNoLoginTranslations };
