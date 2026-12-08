import { panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const multipleSubTypesForm = () => {
  const formNumber = 'multiplesubtypes';

  return form({
    title: 'Paper, digital and paper-no-cover-page',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [textField({ label: 'Navn' })],
      }),
    ],
    properties: formProperties({
      formNumber,
      submissionTypes: ['PAPER', 'DIGITAL', 'PAPER_NO_COVER_PAGE'],
    }),
  });
};

const multipleSubTypesTranslations = () => getMockTranslationsFromForm(multipleSubTypesForm());

export { multipleSubTypesForm, multipleSubTypesTranslations };
