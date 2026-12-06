import { addressValidity, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const addressValidityForm = () => {
  const formNumber = 'addressvalidity';

  return form({
    title: 'AddressValidity component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Standard',
        components: [addressValidity({ key: 'adresseVarighet' })],
      }),
    ],
  });
};

const addressValidityTranslations = () => getMockTranslationsFromForm(addressValidityForm());

export { addressValidityForm, addressValidityTranslations };
