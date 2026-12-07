import {
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

const digitalNoLoginForm = () =>
  form({
    title: 'Digitalnologin digital no login form',
    formNumber: 'DIGITALNOLOGIN-DIGITAL-NO-LOGIN',
    path: 'digitalnologindigitalnologin',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt', validate: { required: true } })],
      }),
    ],
    properties: {
      ...formProperties({
        formNumber: 'DIGITALNOLOGIN-DIGITAL-NO-LOGIN',
        submissionTypes: ['DIGITAL', 'DIGITAL_NO_LOGIN'],
      }),
      ettersendelsesfrist: 14,
    },
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const digitalNoLoginTranslations = () => getMockTranslationsFromForm(digitalNoLoginForm());

export { digitalNoLoginForm, digitalNoLoginTranslations };
