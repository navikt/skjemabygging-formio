import { form, getMockTranslationsFromForm, panel, sender, yourInformation } from '@mocks/builders/form';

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

const organizationSenderPartyTranslations = () => getMockTranslationsFromForm(organizationSenderPartyForm());

export { organizationSenderPartyForm, organizationSenderPartyTranslations };
