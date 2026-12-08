import { attachment, form, formProperties, panel, textField } from '@mocks/builders/form';

const introPagePaperNoCoverPageStaticPdfForm = () =>
  form({
    title: 'Submission Type: Static PDF and Paper No Cover Page',
    formNumber: 'intropagepapernocoverpagestaticpdf',
    path: 'intropagepapernocoverpagestaticpdf',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          textField({ label: 'Tekstfelt' }),
          attachment({ key: 'vedlegg1', label: 'Vedlegg 1', description: 'Beskrivelse 1' }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'intropagepapernocoverpagestaticpdf',
      submissionTypes: ['STATIC_PDF', 'PAPER_NO_COVER_PAGE'],
    }),
  });

export { introPagePaperNoCoverPageStaticPdfForm };
