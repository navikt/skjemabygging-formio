import { htmlElement, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';

const path = 'translationunpublishedlanguage';

const translationUnpublishedLanguageForm = () =>
  form({
    title: 'Skjema med upubliserte oversettelser',
    formNumber: 'TRANSLATION-UNPUBLISHED-LANGUAGE',
    path,
    status: 'published',
    publishedLanguages: ['nb', 'nn'],
    components: [
      panel({
        title: 'Veiledning',
        key: 'veiledning',
        components: [
          htmlElement({ key: 'veiledningstekst', content: 'Her skal det stå litt informasjon om søknaden' }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'TRANSLATION-UNPUBLISHED-LANGUAGE',
      submissionTypes: ['PAPER'],
    }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

// English is translated but not published, so lang=en must not be used
const translationUnpublishedLanguageTranslations = () => ({
  _id: '123',
  data: {
    scope: 'local',
    form: path,
    language: 'en',
    i18n: {
      'Skjema med upubliserte oversettelser': 'Form with unpublished translations',
      Veiledning: 'Guidance',
      'Her skal det stå litt informasjon om søknaden': 'Info about the application',
    },
  },
});

export { translationUnpublishedLanguageForm, translationUnpublishedLanguageTranslations };
