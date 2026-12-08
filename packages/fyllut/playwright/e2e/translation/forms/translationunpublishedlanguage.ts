import { form, formIntroPageWithoutSelfDeclaration, formProperties, htmlElement, panel } from '@mocks/builders/form';

const translationUnpublishedLanguageForm = () =>
  form({
    title: 'Skjema med upubliserte oversettelser',
    formNumber: 'TRANSLATION-UNPUBLISHED-LANGUAGE',
    path: 'translationunpublishedlanguage',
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
    properties: formProperties({ formNumber: 'TRANSLATION-UNPUBLISHED-LANGUAGE', submissionTypes: ['PAPER'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const translationUnpublishedLanguageTranslations = () => ({
  _id: '123',
  data: {
    scope: 'local',
    form: 'translationunpublishedlanguage',
    language: 'en',
    i18n: {
      'Skjema med upubliserte oversettelser': 'Form with unpublished translations',
      Veiledning: 'Guidance',
      'Her skal det stå litt informasjon om søknaden': 'Info about the application',
    },
  },
});

export { translationUnpublishedLanguageForm, translationUnpublishedLanguageTranslations };
