import { form, formIntroPageWithoutSelfDeclaration, formProperties, panel, textField } from '@mocks/builders/form';

const createSavedLanguageForm = (path: string, formNumber: string, status: 'published' | 'pending') =>
  form({
    title: 'Skjema for gjenopptak',
    formNumber,
    path,
    status,
    publishedLanguages: ['nb', 'nn'],
    components: [
      panel({
        title: 'Forklaring',
        key: 'details',
        components: [textField({ key: 'explanation', label: 'Din forklaring' })],
      }),
    ],
    properties: formProperties({ formNumber, submissionTypes: ['DIGITAL'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const createSavedLanguageTranslations = (path: string, id: string) => ({
  _id: id,
  data: {
    scope: 'local',
    form: path,
    language: 'en',
    i18n: {
      'Skjema for gjenopptak': 'Form for resuming an application',
      Forklaring: 'Explanation',
      'Din forklaring': 'Your explanation',
    },
  },
});

export { createSavedLanguageForm, createSavedLanguageTranslations };
