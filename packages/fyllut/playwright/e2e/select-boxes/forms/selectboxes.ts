import { form, getMockTranslationsFromForm, panel, selectBoxes } from '@mocks/builders/form';

const selectBoxesForm = () => {
  const formNumber = 'selectboxes';

  return form({
    title: 'SelectBoxes component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [
          selectBoxes({
            key: 'velgAlternativer',
            label: 'Velg alternativer',
            values: [
              { label: 'Alternativ 1', value: 'alt1' },
              { label: 'Alternativ 2', value: 'alt2' },
            ],
          }),
          selectBoxes({
            key: 'flervalgMedBeskrivelse',
            label: 'Flervalg med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            values: [
              { label: 'Valg A', value: 'valgA' },
              { label: 'Valg B', value: 'valgB' },
            ],
          }),
          selectBoxes({
            key: 'flervalgMedVerdiBeskrivelser',
            label: 'Flervalg med verdi-beskrivelser',
            values: [
              { label: 'Valg med info', value: 'info', description: 'Beskrivelse for valg med info' },
              { label: 'Valg uten info', value: 'noinfo' },
            ],
          }),
          selectBoxes({
            key: 'flervalgMedTilleggsbeskrivelse',
            label: 'Flervalg med tilleggsbeskrivelse',
            additionalDescriptionLabel: 'Mer informasjon',
            additionalDescriptionText: '<p>Dette er tilleggsbeskrivelse</p>',
            values: [
              { label: 'Alternativ X', value: 'altX' },
              { label: 'Alternativ Y', value: 'altY' },
            ],
          }),
        ],
      }),
      panel({
        key: 'validering',
        title: 'Validering',
        components: [
          selectBoxes({
            key: 'flervalgPakrevd',
            label: 'Flervalg påkrevd',
            validate: { required: true },
            values: [
              { label: 'Valg 1', value: 'v1' },
              { label: 'Valg 2', value: 'v2' },
            ],
          }),
          selectBoxes({
            key: 'flervalgIkkePakrevd',
            label: 'Flervalg ikke påkrevd',
            validate: { required: false },
            values: [
              { label: 'Valg 1', value: 'v1' },
              { label: 'Valg 2', value: 'v2' },
            ],
          }),
          selectBoxes({
            key: 'flervalgMedStandardverdi',
            label: 'Flervalg med standardverdi',
            defaultValue: { v1: true, v2: false },
            values: [
              { label: 'Valg 1', value: 'v1' },
              { label: 'Valg 2', value: 'v2' },
            ],
          }),
        ],
      }),
    ],
  });
};

const selectBoxesTranslations = () => getMockTranslationsFromForm(selectBoxesForm());

export { selectBoxesForm, selectBoxesTranslations };
