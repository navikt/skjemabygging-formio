import { checkbox, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const checkboxForm = () => {
  const formNumber = 'checkbox';

  return form({
    title: 'Checkbox component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [
          checkbox({
            key: 'avkryssingsboks',
            label: 'Avkryssingsboks',
            validate: { required: false },
          }),
          checkbox({
            key: 'avkryssingsboksMedBeskrivelse',
            label: 'Avkryssingsboks med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
            validate: { required: false },
          }),
          {
            ...checkbox({
              key: 'lastAvkryssingsboks',
              label: 'Låst avkryssingsboks',
              validate: { required: false },
            }),
            readOnly: true,
          },
          {
            ...checkbox({
              key: 'lastAvkryssingsboksAvkrysset',
              label: 'Låst avkryssingsboks avkrysset',
              validate: { required: false },
            }),
            readOnly: true,
            defaultValue: true,
          },
        ],
      }),
      panel({
        key: 'validering',
        title: 'Validering',
        components: [
          checkbox({
            key: 'avkryssingsboksPakrevd',
            label: 'Avkryssingsboks påkrevd',
            validate: { required: true },
          }),
          checkbox({
            key: 'avkryssingsboksIkkePakrevd',
            label: 'Avkryssingsboks ikke påkrevd',
            validate: { required: false },
          }),
        ],
      }),
    ],
  });
};

const checkboxTranslations = () => getMockTranslationsFromForm(checkboxForm());

export { checkboxForm, checkboxTranslations };
