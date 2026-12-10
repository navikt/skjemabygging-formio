import { attachment, form, formProperties, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const formLoadingForm = () =>
  form({
    title: 'Sendinn form loading',
    formNumber: 'NAV 12-34.56',
    path: 'formloading',
    status: 'published',
    publishedLanguages: ['en'],
    properties: formProperties({ formNumber: 'NAV 12-34.56', subsequentSubmissionTypes: ['PAPER'] }),
    components: [
      panel({
        title: 'Application questions',
        components: [textField({ key: 'applicationOnly', label: 'Application only question' })],
      }),
      panel({
        title: 'Documents',
        components: [
          attachment({
            key: 'firstDocument',
            label: 'First document',
            properties: { vedleggskode: 'N1', vedleggstittel: 'First document archive title' },
          }),
          attachment({
            key: 'secondDocument',
            label: 'Second document',
            properties: { vedleggskode: 'N2', vedleggstittel: 'Second document archive title' },
          }),
        ],
      }),
    ],
  });

const formLoadingTranslations = () => getMockTranslationsFromForm(formLoadingForm());

export { formLoadingForm, formLoadingTranslations };
