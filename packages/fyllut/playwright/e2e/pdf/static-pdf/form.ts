import {
  attachment,
  form,
  formProperties,
  getMockTranslationsFromForm,
  panel,
} from '../../../../../../mocks/mocks/form-builder';

const staticPdfForm = () => {
  const formNumber = 'pdfstatic';

  return form({
    title: 'Static PDF',
    formNumber: formNumber,
    path: 'pdfstaticpdf',
    components: [
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            attachmentType: 'default',
            key: 'vedlegg1',
            label: 'Vedlegg 1',
            description: 'Beskrivelse 1',
            properties: { vedleggskode: 'R4', vedleggstittel: 'Vedleggstittel 1' },
          }),
          attachment({
            attachmentType: 'default',
            key: 'vedlegg2',
            label: 'Vedlegg 2',
            description: 'Beskrivelse 2',
            properties: { vedleggskode: 'K2', vedleggstittel: 'Vedleggstittel 2' },
          }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber,
      submissionTypes: ['STATIC_PDF'],
    }),
  });
};

const staticPdfTranslations = () => getMockTranslationsFromForm(staticPdfForm());

export { staticPdfForm, staticPdfTranslations };
