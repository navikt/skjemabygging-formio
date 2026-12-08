import { drivingList, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const drivingListDeprecatedForm = () =>
  form({
    title: 'Testing driving list',
    formNumber: 'testdrivinglist',
    path: 'testdrivinglist',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [drivingList({ key: 'drivinglist' })],
      }),
    ],
    properties: formProperties({ formNumber: 'testdrivinglist', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const drivingListDeprecatedTranslations = () => getMockTranslationsFromForm(drivingListDeprecatedForm());

export { drivingListDeprecatedForm, drivingListDeprecatedTranslations };
