import {
  container,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  panel,
  radio,
  textField,
} from '@mocks/builders/form';

const containerForm = () => {
  const formNumber = 'container';

  return form({
    title: 'Container component test form',
    formNumber,
    path: 'container',
    components: [
      panel({
        title: 'Visning',
        components: [
          container({
            label: 'Beholder med synlig overskrift',
            key: 'beholderSynlig',
            hideLabel: false,
            components: [textField({ label: 'Tekstfelt i beholder' })],
          }),
          container({
            label: 'Beholder med skjult overskrift',
            key: 'beholderSkjult',
            hideLabel: true,
            components: [textField({ label: 'Tekstfelt i beholder med skjult overskrift' })],
          }),
        ],
      }),
    ],
  });
};

const containerTranslations = () => getMockTranslationsFromForm(containerForm());

const containerNestedForm = () =>
  form({
    title: 'Nested containers',
    formNumber: 'containernested',
    path: 'containernested',
    components: [
      panel({
        key: 'introduksjon',
        title: 'Introduksjon',
        components: [
          htmlElement({
            content: '<p>Her er litt tekst...</p>',
            key: 'htmlelement',
            textDisplay: 'form',
          }),
        ],
      }),
      panel({
        key: 'visBeholdere',
        title: 'Vis beholdere',
        components: [
          radio({
            key: 'visYtreContainer',
            label: 'Vis ytre container',
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          radio({
            key: 'visIndreContainer',
            label: 'Vis indre container',
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          container({
            conditional: {
              show: true,
              when: 'visYtreContainer',
              eq: 'ja',
            },
            hideLabel: true,
            key: 'ytreContainer',
            label: 'Ytre container',
            components: [
              textField({
                key: 'ytreTekstfelt',
                label: 'Ytre tekstfelt',
                validate: { required: false },
              }),
              container({
                conditional: {
                  show: true,
                  when: 'visIndreContainer',
                  eq: 'ja',
                },
                hideLabel: true,
                key: 'indreContainer',
                label: 'Indre container',
                components: [
                  textField({
                    key: 'indreTekstfelt',
                    label: 'Indre tekstfelt',
                    validate: { required: false },
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'containernested', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const containerNestedTranslations = () => getMockTranslationsFromForm(containerNestedForm());

export { containerForm, containerNestedForm, containerNestedTranslations, containerTranslations };
