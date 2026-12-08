import { attachment, container, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const userTypeSettingsForm = () => ({
  ...form({
    title: 'Sendinn user type settings',
    formNumber: 'NAV test',
    path: 'usertypesettings',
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

const userTypeSettingsTranslations = () => getMockTranslationsFromForm(userTypeSettingsForm());

export { userTypeSettingsForm, userTypeSettingsTranslations };
