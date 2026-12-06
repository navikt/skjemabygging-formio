import { panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formIntroPage from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const onlypapernocoverpageForm = () => {
  const formNumber = 'onlypapernocoverpage';

  return form({
    title: 'Only paper-no-cover-page',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [textField({ label: 'Navn' })],
      }),
    ],
    properties: formProperties({
      formNumber,
      submissionTypes: ['PAPER_NO_COVER_PAGE'],
    }),
    introPage: formIntroPage({ enabled: false }),
  });
};

const onlypapernocoverpageTranslations = () => getMockTranslationsFromForm(onlypapernocoverpageForm());

export { onlypapernocoverpageForm, onlypapernocoverpageTranslations };
