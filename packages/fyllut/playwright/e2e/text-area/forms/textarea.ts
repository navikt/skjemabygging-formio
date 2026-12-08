import { form, getMockTranslationsFromForm, panel, textArea } from '@mocks/builders/form';

const textAreaForm = () => {
  const formNumber = 'textarea';

  return form({
    title: 'TextArea component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [
          textArea({
            key: 'tekstomrade',
            label: 'Tekstområde',
          }),
          textArea({
            key: 'tekstomradeMedBeskrivelse',
            label: 'Tekstområde med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
          textArea({
            key: 'tekstomradeFastHoyde',
            label: 'Tekstområde fast høyde',
            autoExpand: false,
          }),
        ],
      }),
      panel({
        key: 'validering',
        title: 'Validering',
        components: [
          textArea({
            key: 'tekstomradePakrevd',
            label: 'Tekstområde påkrevd',
            validate: { required: true },
          }),
          textArea({
            key: 'tekstomradeIkkePakrevd',
            label: 'Tekstområde ikke påkrevd',
            validate: { required: false },
          }),
          textArea({
            key: 'tekstomradeMinOgMax',
            label: 'Tekstområde min og max',
            validate: { minLength: 3, maxLength: 10 },
          }),
        ],
      }),
    ],
  });
};

const textAreaTranslations = () => getMockTranslationsFromForm(textAreaForm());

export { textAreaForm, textAreaTranslations };
