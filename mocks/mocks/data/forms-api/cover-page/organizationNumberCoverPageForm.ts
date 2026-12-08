import { organizationNumber, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const organizationNumberCoverPageForm = () => {
  const formNumber = 'coverpageorganizationnumber';

  return form({
    title: 'Cover page organization number test form',
    formNumber,
    path: formNumber,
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
};

const organizationNumberCoverPageTranslations = () => getMockTranslationsFromForm(organizationNumberCoverPageForm());

export { organizationNumberCoverPageForm, organizationNumberCoverPageTranslations };
