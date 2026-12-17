import { attachment, container, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const downloadForm = () => ({
  ...form({
    title: 'Sendinn download',
    formNumber: 'NAV test',
    path: 'download',
    status: 'published',
    publishedLanguages: ['en'],
    properties: {
      ...formProperties({ formNumber: 'NAV test', subsequentSubmissionTypes: ['PAPER'] }),
      enhetstyper: ['LOKAL', 'HMS'],
    },
    components: [
      panel({
        title: 'Source documents',
        components: [
          container({
            key: 'nestedSource',
            label: 'Nested source',
            components: [
              attachment({
                key: 'evidence',
                id: 'evidence-id',
                navId: 'evidence-id',
                label: 'Evidence document',
                properties: { vedleggskode: 'N1' },
              }),
            ],
          }),
          attachment({
            key: 'other',
            id: 'other-id',
            navId: 'other-id',
            label: 'Other document',
            attachmentType: 'other',
          }),
        ],
      }),
    ],
  }),
  revision: 3,
});

const downloadTranslations = () => getMockTranslationsFromForm(downloadForm());

export { downloadForm, downloadTranslations };
