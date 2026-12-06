import { panel } from '../../../../builders/form/components';
import sender from '../../../../builders/form/components/cutomized/sender';
import yourInformation from '../../../../builders/form/components/cutomized/yourInformation';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const organizationSenderPartyForm = () =>
  form({
    title: 'Party mapping organization sender test form',
    formNumber: 'Party mapping 002',
    path: 'partymappingorganizationsender',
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
