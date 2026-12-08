import { panel } from '../../../../builders/form/components';
import yourInformation from '../../../../builders/form/components/cutomized/yourInformation';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const prefillUnavailablePartyForm = () =>
  form({
    title: 'Party mapping prefill unavailable test form',
    formNumber: 'Party mapping 003',
    path: 'partymappingprefillunavailable',
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [yourInformation()],
      }),
    ],
  });

const prefillUnavailablePartyTranslations = () => getMockTranslationsFromForm(prefillUnavailablePartyForm());

export { prefillUnavailablePartyForm, prefillUnavailablePartyTranslations };
