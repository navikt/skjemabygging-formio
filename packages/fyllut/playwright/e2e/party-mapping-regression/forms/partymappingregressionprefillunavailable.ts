import { form, getMockTranslationsFromForm, panel, yourInformation } from '@mocks/builders/form';

const prefillUnavailablePartyForm = () =>
  form({
    title: 'Party mapping prefill unavailable test form',
    formNumber: 'Party mapping 003',
    path: 'partymappingregressionprefillunavailable',
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [yourInformation()],
      }),
    ],
  });

const prefillUnavailablePartyTranslations = () => getMockTranslationsFromForm(prefillUnavailablePartyForm());

export { prefillUnavailablePartyForm, prefillUnavailablePartyTranslations };
