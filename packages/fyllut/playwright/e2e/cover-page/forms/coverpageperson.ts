import { form, getMockTranslationsFromForm, identity, panel, yourInformation } from '@mocks/builders/form';

const personCoverPageForm = () =>
  form({
    title: 'Cover page person test form',
    formNumber: 'coverpageperson',
    path: 'coverpageperson',
    components: [
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [
          yourInformation({
            components: [identity({ prefill: true })],
          }),
        ],
      }),
    ],
  });

const personCoverPageTranslations = () => getMockTranslationsFromForm(personCoverPageForm());

export { personCoverPageForm, personCoverPageTranslations };
