import { attachment, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const pdfStaticForm = () => {
  const formNumber = 'pdfstatic';

  return form({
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
};

const pdfStaticTranslations = () => getMockTranslationsFromForm(pdfStaticForm());

export { pdfStaticForm, pdfStaticTranslations };
