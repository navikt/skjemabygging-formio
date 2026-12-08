import { activites, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';
import { createYourInformation } from './shared';

const mellomlagringPartialForm = () =>
  form({
    title: 'Mellomlagring partial form',
    formNumber: 'ML-PARTIAL',
    path: 'mellomlagringpartial',
    components: [
      panel({
        title: 'Dine opplysninger',
        key: 'dineOpplysningerPanel',
        components: [createYourInformation()],
      }),
      panel({
        title: 'Aktivitet',
        key: 'aktivitet',
        components: [activites({ validate: { required: true } })],
      }),
    ],
    properties: formProperties({ formNumber: 'ML-PARTIAL' }),
  });

const mellomlagringPartialTranslations = () => getMockTranslationsFromForm(mellomlagringPartialForm());

export { mellomlagringPartialForm, mellomlagringPartialTranslations };
