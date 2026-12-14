import { form, formProperties, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const themeForm = () => {
  const formNumber = 'theme';

  return form({
    title: 'Theme test form',
    formNumber,
    path: formNumber,
    properties: formProperties({ formNumber, submissionTypes: ['PAPER'] }),
    components: [
      panel({
        title: 'Steg 1',
        components: [textField({ label: 'Felt på steg 1', key: 'step1Field' })],
      }),
    ],
  });
};

const themeTranslations = () => getMockTranslationsFromForm(themeForm());

export { themeForm, themeTranslations };
