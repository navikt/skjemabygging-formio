import { attachment, container, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const acceptanceFormWith = (path: string, properties: Record<string, unknown> = {}, publishedLanguages = ['en']) => ({
  ...form({
    title: 'Sendinn acceptance',
    formNumber: 'NAV test',
    path,
    status: 'published',
    publishedLanguages,
    properties: {
      ...formProperties({ formNumber: 'NAV test', subsequentSubmissionTypes: ['PAPER'] }),
      enhetstyper: ['LOKAL', 'HMS'],
      navUnitDescription: 'Choose the receiving office',
      ...properties,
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

const acceptanceForm = () => acceptanceFormWith('acceptance');
const acceptanceRecipientForm = () =>
  acceptanceFormWith('acceptancerecipient', { mottaksadresseId: 'sendinn-recipient' });
const acceptanceNynorskForm = () => acceptanceFormWith('acceptancenynorsk', { hideUserTypes: true }, ['nn', 'en']);

const acceptanceForms = () => [
  { form: acceptanceForm(), translations: getMockTranslationsFromForm(acceptanceForm()) },
  { form: acceptanceRecipientForm(), translations: getMockTranslationsFromForm(acceptanceRecipientForm()) },
  { form: acceptanceNynorskForm(), translations: getMockTranslationsFromForm(acceptanceNynorskForm(), 'nn') },
];

export { acceptanceForm, acceptanceForms, acceptanceNynorskForm, acceptanceRecipientForm };
