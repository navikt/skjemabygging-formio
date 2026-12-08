import { form, formProperties, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const rendererInitializationForm = () =>
  form({
    title: 'Renderer initialization',
    formNumber: 'rendererinitialization',
    path: 'rendererinitialization',
    properties: formProperties({ formNumber: 'rendererinitialization', submissionTypes: ['DIGITAL'] }),
    components: [
      panel({
        key: 'first',
        title: 'First page',
        components: [textField({ key: 'answer', label: 'Answer', validate: { required: false } })],
      }),
      panel({
        key: 'second',
        title: 'Second page',
        components: [textField({ key: 'otherAnswer', label: 'Other answer', validate: { required: false } })],
      }),
    ],
  });

const rendererInitializationTranslations = () => getMockTranslationsFromForm(rendererInitializationForm());

export { rendererInitializationForm, rendererInitializationTranslations };
