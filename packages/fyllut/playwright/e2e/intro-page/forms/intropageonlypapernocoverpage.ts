import { form, formIntroPage, formProperties, panel, textField } from '@mocks/builders/form';

const introPageOnlyPaperNoCoverPageForm = () =>
  form({
    title: 'Submission Type: Paper No Cover Page',
    formNumber: 'intropageonlypapernocoverpage',
    path: 'intropageonlypapernocoverpage',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt' })],
      }),
    ],
    properties: formProperties({
      formNumber: 'intropageonlypapernocoverpage',
      submissionTypes: ['PAPER_NO_COVER_PAGE'],
    }),
    introPage: formIntroPage({ enabled: false }),
  });

export { introPageOnlyPaperNoCoverPageForm };
