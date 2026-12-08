import { attachment, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const summaryPageDownloadForm = () =>
  form({
    title: 'Summary page attachment download test form',
    formNumber: 'summarypagedownload',
    path: 'summarypagedownload',
    components: [
      panel({ title: 'Visning', components: [] }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            key: 'vedleggUploadOnly',
            attachmentType: 'default',
            label: 'Vedlegg upload-only',
            validate: { required: true },
            attachmentValues: {
              nav: { enabled: false, additionalDocumentation: {} },
              andre: { enabled: false, additionalDocumentation: {} },
              harIkke: { enabled: false, additionalDocumentation: {} },
              ettersender: { enabled: false, showDeadline: false, additionalDocumentation: { enabled: false } },
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              levertTidligere: { enabled: false, additionalDocumentation: { enabled: false } },
            },
          }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'summarypagedownload',
      submissionTypes: ['DIGITAL', 'DIGITAL_NO_LOGIN'],
    }),
  });

const summaryPageDownloadTranslations = () => getMockTranslationsFromForm(summaryPageDownloadForm());

export { summaryPageDownloadForm, summaryPageDownloadTranslations };
