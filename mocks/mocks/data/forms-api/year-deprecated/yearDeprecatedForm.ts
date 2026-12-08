import { panel, year } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const yearDeprecatedForm = () =>
  form({
    title: 'Test årstall',
    formNumber: 'testarstall',
    path: 'testarstall',
    components: [
      panel({
        key: 'panelMedArstall',
        title: 'Panel med årstall',
        components: [
          year({
            key: 'pakrevdArstall',
            label: 'Påkrevd årstall',
            validate: { required: true },
          }),
          year({
            key: 'minMaxArstall',
            label: 'MinMax årstall',
            validate: { required: true, minYear: 1992, maxYear: 1998 },
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'testarstall', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const yearDeprecatedTranslations = () => getMockTranslationsFromForm(yearDeprecatedForm());

export { yearDeprecatedForm, yearDeprecatedTranslations };
