import { addressValidity, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const addressValidityTestForm = () => {
  const formNumber = 'addressvalidity';

  return form({
    title: 'AddressValidity component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Standard',
        components: [addressValidity({ key: 'adresseVarighet' })],
      }),
    ],
  });
};

const addressValidityTranslations = () => getMockTranslationsFromForm(addressValidityTestForm());

export { addressValidityTestForm, addressValidityTranslations };
