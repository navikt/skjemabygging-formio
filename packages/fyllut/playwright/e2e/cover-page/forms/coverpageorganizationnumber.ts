import { form, getMockTranslationsFromForm, organizationNumber, panel } from '@mocks/builders/form';

const organizationNumberCoverPageForm = () =>
  form({
    title: 'Cover page organization number test form',
    formNumber: 'coverpageorganizationnumber',
    path: 'coverpageorganizationnumber',
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [
          organizationNumber({
            label: 'Organisasjonsnummer',
            coverPageUser: true,
          }),
        ],
      }),
    ],
  });

const organizationNumberCoverPageTranslations = () => getMockTranslationsFromForm(organizationNumberCoverPageForm());

export { organizationNumberCoverPageForm, organizationNumberCoverPageTranslations };
