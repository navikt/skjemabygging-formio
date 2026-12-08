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

const personSenderPartyTranslations = () => getMockTranslationsFromForm(personSenderPartyForm());

export { personSenderPartyForm, personSenderPartyTranslations };
