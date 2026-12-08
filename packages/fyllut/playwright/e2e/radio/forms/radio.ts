import { form, getMockTranslationsFromForm, panel, radio } from '@mocks/builders/form';

const radioForm = () => {
  const formNumber = 'radio';

  return form({
    title: 'Radio component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [
          radio({
            key: 'radio',
            label: 'Radio',
            values: [
              { label: 'NRK P1', value: 'nrkp1' },
              { label: 'NRK P2', value: 'nrkp2' },
            ],
          }),
          radio({
            key: 'radioMedBeskrivelse',
            label: 'Radio med beskrivelse',
            description: '<p>Beskrivelse</p>',
            additionalDescriptionText: '<p>Utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
            values: [
              { label: 'NRK P3', value: 'nrkp3' },
              { label: 'NRK P13', value: 'nrkp13' },
            ],
          }),
        ],
      }),
      panel({
        key: 'data',
        title: 'Data',
        components: [
          radio({
            key: 'radioknapperMedBeskrivelse',
            label: 'Radioknapper med beskrivelse',
            values: [
              { label: 'Ja', value: 'ja', description: 'Positivt svar' },
              { label: 'Nei', value: 'nei', description: 'Negativt svar' },
              { label: 'Kanskje', value: 'kanskje', description: 'Nølende svar' },
            ],
          }),
        ],
      }),
      panel({
        key: 'validering',
        title: 'Validering',
        components: [
          radio({
            key: 'radioknapperPakrevd',
            label: 'Radioknapper påkrevd',
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          radio({
            key: 'radioknapperIkkePakrevd',
            label: 'Radioknapper ikke påkrevd',
            validate: { required: false },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
        ],
      }),
    ],
  });
};

const radioTranslations = () => getMockTranslationsFromForm(radioForm());

export { radioForm, radioTranslations };
