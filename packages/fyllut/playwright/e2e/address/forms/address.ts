import { address, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const addressForm = () => {
  const formNumber = 'address';

  return form({
    title: 'Address component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Norsk adresse',
        components: [address({ addressType: 'NORWEGIAN_ADDRESS', key: 'norsk' })],
      }),
      panel({
        title: 'Postboksadresse',
        components: [address({ addressType: 'POST_OFFICE_BOX', key: 'postboks' })],
      }),
      panel({
        title: 'Utenlandsk adresse',
        components: [address({ addressType: 'FOREIGN_ADDRESS', key: 'utland' })],
      }),
      panel({
        title: 'Adressevalg',
        components: [
          {
            ...address({ key: 'adressevalg' }),
            addressType: undefined,
            prefillKey: 'sokerAdresser',
            customLabels: { livesInNorway: 'Bor du i Norge?' },
          },
        ],
      }),
      panel({
        title: 'Utenprefillwizarduser',
        components: [
          {
            ...address({ key: 'utenprefillWizardUser' }),
            prefillKey: undefined,
            addressTypeWizard: 'user',
            addressType: undefined,
            customLabels: { livesInNorway: 'Bor du i Norge?' },
          },
        ],
      }),
      panel({
        title: 'Utenprefillpredefinedutentype',
        components: [
          {
            ...address({ key: 'utenprefillPredefinedUtenType' }),
            prefillKey: undefined,
            addressTypeWizard: 'predefined',
            addressType: undefined,
          },
        ],
      }),
      panel({
        title: 'Utenprefillpredefinednorsk',
        components: [
          {
            ...address({ key: 'utenprefillPredefinedNorsk' }),
            prefillKey: undefined,
            addressTypeWizard: 'predefined',
            addressType: 'NORWEGIAN_ADDRESS',
          },
        ],
      }),
      panel({
        title: 'Utenprefillundefinedutentype',
        components: [
          {
            ...address({ key: 'utenprefillUndefinedUtenType' }),
            prefillKey: undefined,
            addressTypeWizard: undefined,
            addressType: undefined,
          },
        ],
      }),
      panel({
        title: 'Utenprefillundefinednorsk',
        components: [
          {
            ...address({ key: 'utenprefillUndefinedNorsk' }),
            prefillKey: undefined,
            addressTypeWizard: undefined,
            addressType: 'NORWEGIAN_ADDRESS',
          },
        ],
      }),
    ],
  });
};

const addressTranslations = () => getMockTranslationsFromForm(addressForm());

export { addressForm, addressTranslations };
