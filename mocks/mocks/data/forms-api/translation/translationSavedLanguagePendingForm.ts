import { panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';

const path = 'translationsavedlanguagepending';

const translationSavedLanguagePendingForm = () =>
  form({
    title: 'Skjema for gjenopptak',
    formNumber: 'TRANSLATION-SAVED-LANGUAGE-PENDING',
    path,
    status: 'pending',
    publishedLanguages: ['nb', 'nn'],
    components: [
      panel({
        title: 'Forklaring',
        key: 'details',
        components: [textField({ key: 'explanation', label: 'Din forklaring' })],
      }),
    ],
    properties: formProperties({
      formNumber: 'TRANSLATION-SAVED-LANGUAGE-PENDING',
      submissionTypes: ['DIGITAL'],
    }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const translationSavedLanguagePendingTranslations = () => ({
  _id: '124',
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

export { translationSavedLanguagePendingForm, translationSavedLanguagePendingTranslations };
