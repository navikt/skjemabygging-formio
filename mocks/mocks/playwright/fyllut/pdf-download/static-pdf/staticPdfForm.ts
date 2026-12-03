import { attachment, panel } from '../../../../form-builder/components';
import form from '../../../../form-builder/form/form';
import formProperties from '../../../../form-builder/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../form-builder/shared/utils';

const createStaticPdfForm = (formNumber: string) =>
  form({
    title: 'Static PDF',
    formNumber: formNumber,
    path: formNumber,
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

const staticPdfForm = () => createStaticPdfForm('pdfdownloadstaticpdf');

const staticPdfTranslations = () => getMockTranslationsFromForm(staticPdfForm());

export { createStaticPdfForm, staticPdfForm, staticPdfTranslations };
