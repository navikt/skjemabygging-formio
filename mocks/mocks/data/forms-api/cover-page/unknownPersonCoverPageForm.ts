import { panel } from '../../../../builders/form/components';
import yourInformation from '../../../../builders/form/components/cutomized/yourInformation';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const unknownPersonCoverPageForm = () => {
  const formNumber = 'coverpageunknownperson';

  return form({
    title: 'Cover page unknown person test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation()],
      }),
    ],
  });
};

const unknownPersonCoverPageTranslations = () => getMockTranslationsFromForm(unknownPersonCoverPageForm());

export { unknownPersonCoverPageForm, unknownPersonCoverPageTranslations };
