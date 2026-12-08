import { form, formProperties, panel, textField } from '@mocks/builders/form';

const introPageMultipleSubTypesForm = () =>
  form({
    title: 'Paper, digital and paper-no-cover-page',
    formNumber: 'intropagemultiplesubtypes',
    path: 'intropagemultiplesubtypes',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Navn' })],
      }),
    ],
    properties: formProperties({
      formNumber: 'intropagemultiplesubtypes',
      submissionTypes: ['PAPER', 'DIGITAL', 'PAPER_NO_COVER_PAGE'],
    }),
  });

export { introPageMultipleSubTypesForm };
