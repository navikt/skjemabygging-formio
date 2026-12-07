import {
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

const navUnitSelectionForm = () => {
  const base = form({
    title: 'NAV unit selection form',
    formNumber: 'NAV-UNIT-SELECTION',
    path: 'navunitselection',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt', validate: { required: true } })],
      }),
    ],
    properties: formProperties({ formNumber: 'NAV-UNIT-SELECTION', submissionTypes: ['PAPER'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

  return {
    ...base,
    properties: {
      ...base.properties,
      enhetMaVelgesVedPapirInnsending: true,
      enhetstyper: ['ALS'],
      navUnitDescription: 'Velg riktig NAV-enhet',
    },
  };
};

const navUnitSelectionTranslations = () => getMockTranslationsFromForm(navUnitSelectionForm());

export { navUnitSelectionForm, navUnitSelectionTranslations };
