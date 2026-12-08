import {
  accountNumber,
  dataGrid,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  iban,
  nationalIdentityNumber,
  organizationNumber,
  panel,
  textField,
} from '@mocks/builders/form';

const dataGridOptionalForm = () =>
  form({
    title: 'Testskjema med datagrid',
    formNumber: 'datagridoptional',
    path: 'datagridoptional',
    components: [
      panel({
        key: 'datagridMedValgfrieFelter',
        title: 'Datagrid med valgfrie felter',
        components: [
          dataGrid({
            key: 'valgfrieFelter1',
            label: 'Valgfrie felter',
            validate: { required: false },
            components: [
              textField({
                key: 'tekstfelt',
                label: 'Tekstfelt',
                validate: { required: false },
              }),
              nationalIdentityNumber({
                key: 'fodselsnummerDNummer',
                label: 'Fødselsnummer eller d-nummer',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateFnrNew(input)',
                },
              }),
              accountNumber({
                key: 'kontoNummer',
                label: 'Kontonummer',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateAccountNumber(input)',
                },
              }),
              iban({
                key: 'iban',
                label: 'IBAN',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateIban(input);',
                },
              }),
              organizationNumber({
                key: 'orgNr',
                label: 'Organisasjonsnummer',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateOrganizationNumber(input)',
                },
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datagridoptional', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridOptionalTranslations = () => getMockTranslationsFromForm(dataGridOptionalForm());

export { dataGridOptionalForm, dataGridOptionalTranslations };
