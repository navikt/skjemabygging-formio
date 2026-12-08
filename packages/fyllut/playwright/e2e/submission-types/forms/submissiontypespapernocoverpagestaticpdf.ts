import { attachment, form, formProperties, panel, textField } from '@mocks/builders/form';

const subTypesPaperNoCoverPageStaticPdfForm = () =>
  form({
    title: 'Submission Type: Static PDF and Paper No Cover Page',
    formNumber: 'submissiontypespapernocoverpagestaticpdf',
    path: 'submissiontypespapernocoverpagestaticpdf',
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [
          textField({ label: 'Tekstfelt' }),
          attachment({ key: 'vedlegg1', label: 'Vedlegg 1', description: 'Beskrivelse 1' }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'submissiontypespapernocoverpagestaticpdf',
      submissionTypes: ['STATIC_PDF', 'PAPER_NO_COVER_PAGE'],
    }),
  });

export { subTypesPaperNoCoverPageStaticPdfForm };
