import { form, getMockTranslationsFromForm, panel, sender, yourInformation } from '@mocks/builders/form';

const personSenderPartyForm = () =>
  form({
    title: 'Party mapping person sender test form',
    formNumber: 'Party mapping 001',
    path: 'partymappingregressionpersonsender',
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [yourInformation()],
      }),
      panel({
        title: 'Avsender',
        components: [sender({ senderRole: 'person' })],
      }),
    ],
  });

const organizationSenderPartyForm = () =>
  form({
    title: 'Party mapping organization sender test form',
    formNumber: 'Party mapping 002',
    path: 'partymappingregressionorganizationsender',
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [yourInformation()],
      }),
      panel({
        title: 'Avsender',
        components: [sender({ senderRole: 'organization' })],
      }),
    ],
  });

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

const personSenderPartyTranslations = () => getMockTranslationsFromForm(personSenderPartyForm());
const organizationSenderPartyTranslations = () => getMockTranslationsFromForm(organizationSenderPartyForm());
const prefillUnavailablePartyTranslations = () => getMockTranslationsFromForm(prefillUnavailablePartyForm());

export {
  organizationSenderPartyForm,
  organizationSenderPartyTranslations,
  personSenderPartyForm,
  personSenderPartyTranslations,
  prefillUnavailablePartyForm,
  prefillUnavailablePartyTranslations,
};
