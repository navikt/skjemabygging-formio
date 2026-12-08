import { drivingList, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const drivingListComplexForm = () =>
  form({
    title: 'Testing driving list',
    formNumber: 'drivinglistcomplex',
    path: 'drivinglistcomplex',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [drivingList({ key: 'drivinglist' })],
      }),
    ],
    properties: formProperties({ formNumber: 'drivinglistcomplex', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const drivingListComplexTranslations = () => getMockTranslationsFromForm(drivingListComplexForm());

export { drivingListComplexForm, drivingListComplexTranslations };
