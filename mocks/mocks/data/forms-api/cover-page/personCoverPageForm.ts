import { panel } from '../../../../builders/form/components';
import identity from '../../../../builders/form/components/cutomized/identity';
import yourInformation from '../../../../builders/form/components/cutomized/yourInformation';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const personCoverPageForm = () => {
  const formNumber = 'coverpageperson';

  return form({
    title: 'Cover page person test form',
    formNumber,
    path: formNumber,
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
};

const personCoverPageTranslations = () => getMockTranslationsFromForm(personCoverPageForm());

export { personCoverPageForm, personCoverPageTranslations };
