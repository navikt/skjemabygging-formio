import { panel } from '../../../../builders/form/components';
import sender from '../../../../builders/form/components/cutomized/sender';
import yourInformation from '../../../../builders/form/components/cutomized/yourInformation';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const personSenderPartyForm = () =>
  form({
    title: 'Party mapping person sender test form',
    formNumber: 'Party mapping 001',
    path: 'partymappingpersonsender',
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
