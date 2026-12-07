import {
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

const activeTasksForm = () =>
  form({
    title: 'Active tasks test form',
    formNumber: 'NAV-ACTIVE-01',
    path: 'activetasks',
    components: [
      panel({
        title: 'Dine opplysninger',
        key: 'dineOpplysninger',
        components: [textField({ key: 'navn', label: 'Navn', validate: { required: false } })],
      }),
    ],
    properties: {
      ...formProperties({
        formNumber: 'NAV-ACTIVE-01',
        subjectOfSubmission: 'BAR',
        submissionTypes: ['PAPER', 'DIGITAL'],
        subsequentSubmissionTypes: ['PAPER', 'DIGITAL'],
      }),
      isTestForm: true,
    },
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const activeTasksTranslations = () => getMockTranslationsFromForm(activeTasksForm());

export { activeTasksForm, activeTasksTranslations };
