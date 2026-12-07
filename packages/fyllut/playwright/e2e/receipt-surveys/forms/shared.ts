import {
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  identity,
  panel,
  textField,
  yourInformation,
} from '@mocks/builders/form';

const createDigitalSurveyBaseForm = (path: string, formNumber: string, title: string) =>
  form({
    title,
    formNumber,
    path,
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          yourInformation({
            key: 'dineOpplysninger',
            hidden: true,
            clearOnHide: false,
            components: [
              identity({
                prefill: true,
                hidden: true,
                clearOnHide: false,
                validate: { required: false },
              }),
            ],
          }),
          textField({ label: 'Tekstfelt', validate: { required: true } }),
        ],
      }),
    ],
    properties: formProperties({ formNumber, submissionTypes: ['DIGITAL'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

export { createDigitalSurveyBaseForm };
