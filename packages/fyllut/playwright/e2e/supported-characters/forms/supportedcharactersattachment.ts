import {
  attachment,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
} from '@mocks/builders/form';

const supportedCharsAttachmentForm = () =>
  form({
    title: 'Supported characters attachment',
    formNumber: 'SUPPORTED-CHARS-ATTACHMENT',
    path: 'supportedcharactersattachment',
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [],
      }),
      panel({
        key: 'vedlegg',
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            key: 'annenDokumentasjonUploadOnly',
            attachmentType: 'other',
            label: 'Annen dokumentasjon upload-only',
            validate: { required: true },
            attachmentValues: {
              leggerVedNaa: { enabled: true },
              nei: { enabled: false },
            },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'SUPPORTED-CHARS-ATTACHMENT', submissionTypes: ['DIGITAL'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const supportedCharsAttachmentTranslations = () => getMockTranslationsFromForm(supportedCharsAttachmentForm());

export { supportedCharsAttachmentForm, supportedCharsAttachmentTranslations };
