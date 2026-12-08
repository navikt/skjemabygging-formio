import {
  accountNumber,
  dataGrid,
  iban,
  nationalIdentityNumber,
  organizationNumber,
  panel,
  textField,
} from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const datagridMainForm = () =>
  form({
    title: 'Testskjema med datagrid',
    formNumber: 'datagrid123',
    path: 'datagrid123',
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
    properties: formProperties({ formNumber: 'datagrid123', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const datagridMainTranslations = () => getMockTranslationsFromForm(datagridMainForm());

export { datagridMainForm, datagridMainTranslations };
