import { form, getMockTranslationsFromForm, panel, yourInformation } from '@mocks/builders/form';

const unknownPersonCoverPageForm = () =>
  form({
    title: 'Cover page unknown person test form',
    formNumber: 'coverpageunknownperson',
    path: 'coverpageunknownperson',
    components: [
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation()],
      }),
    ],
  });

const unknownPersonCoverPageTranslations = () => getMockTranslationsFromForm(unknownPersonCoverPageForm());

export { unknownPersonCoverPageForm, unknownPersonCoverPageTranslations };
