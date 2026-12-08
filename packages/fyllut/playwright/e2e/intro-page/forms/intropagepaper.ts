import { form, formProperties, panel, textField } from '@mocks/builders/form';

const introPagePaperForm = () =>
  form({
    title: 'Intro page paper form',
    formNumber: 'INTRO-PAGE-PAPER',
    path: 'intropagepaper',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt', validate: { required: true } })],
      }),
    ],
    properties: formProperties({ formNumber: 'INTRO-PAGE-PAPER', submissionTypes: ['PAPER'] }),
  });

export { introPagePaperForm };
