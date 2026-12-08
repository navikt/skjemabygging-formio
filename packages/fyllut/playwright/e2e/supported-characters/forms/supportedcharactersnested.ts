import {
  checkbox,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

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

export { supportedCharsNestedForm, supportedCharsNestedTranslations };
