import { attachment, container, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const journeyForm = () =>
  form({
    title: 'Sendinn journey',
    formNumber: 'NAV test',
    path: 'journey',
    status: 'published',
    publishedLanguages: ['en'],
    properties: {
      ...formProperties({ formNumber: 'NAV test', subsequentSubmissionTypes: ['PAPER'] }),
      enhetstyper: ['LOKAL', 'HMS'],
      navUnitDescription: 'Choose the receiving office',
    },
    components: [
      panel({
        title: 'Source documents',
        components: [
          container({
            key: 'nestedSource',
            label: 'Nested source',
            components: [
              attachment({ key: 'evidence', label: 'Evidence document', properties: { vedleggskode: 'N1' } }),
            ],
          }),
          attachment({ key: 'other', label: 'Other document', attachmentType: 'other' }),
        ],
      }),
    ],
  });

const journeyTranslations = () => getMockTranslationsFromForm(journeyForm());

export { journeyForm, journeyTranslations };
