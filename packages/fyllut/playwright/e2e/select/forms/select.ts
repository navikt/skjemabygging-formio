import { form, getMockTranslationsFromForm, navSelect, panel, select } from '@mocks/builders/form';

const options = [
  { label: 'Alternativ 1', value: 'alt1' },
  { label: 'Alternativ 2', value: 'alt2' },
  { label: 'Alternativ 3', value: 'alt3' },
];

const selectForm = () => {
  const formNumber = 'select';

  return form({
    title: 'Select component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [
          navSelect({
            key: 'velgAlternativ',
            label: 'Velg alternativ',
            values: options,
          }),
          navSelect({
            key: 'velgAlternativMedBeskrivelse',
            label: 'Velg alternativ med beskrivelse',
            values: options,
            description: '<p>Dette er en beskrivelse</p>',
          }),
          navSelect({
            key: 'nedtrekksmenyMedStandardverdi',
            label: 'Nedtrekksmeny med standardverdi',
            values: options,
            defaultValue: { label: 'Alternativ 2', value: 'alt2' },
          }),
          navSelect({
            key: 'lastAlternativ',
            label: 'Låst alternativ',
            values: options,
            defaultValue: 'alt1',
            readOnly: true,
            selectType: 'select',
          }),
        ],
      }),
      panel({
        key: 'eldreSelect',
        title: 'Eldre select',
        components: [
          select({
            key: 'nedtrekksmenyGammelType',
            label: 'Nedtrekksmeny gammel type',
            values: [
              { label: 'Ape', value: 'ape' },
              { label: 'Løve', value: 'love' },
            ],
          }),
          select({
            key: 'landChoiceJs',
            label: 'Land (ChoiceJS)',
            widget: 'choicesjs',
            values: [
              { label: 'Belgia', value: 'belgia' },
              { label: 'Danmark', value: 'danmark' },
              { label: 'Norge', value: 'norge' },
              { label: 'Sverige', value: 'sverige' },
            ],
          }),
          select({
            key: 'sfareHtml5',
            label: 'Sfære (HTML5)',
            widget: 'html5',
            defaultValue: '0.00',
            values: [
              { label: '1,25', value: '1.25' },
              { label: '0,00', value: '0.00' },
              { label: '-1,25', value: '-1.25' },
            ],
          }),
        ],
      }),
      panel({
        key: 'validering',
        title: 'Validering',
        components: [
          navSelect({
            key: 'alternativPakrevd',
            label: 'Alternativ påkrevd',
            values: options,
          }),
          navSelect({
            key: 'alternativIkkePakrevd',
            label: 'Alternativ ikke påkrevd',
            values: options,
            validate: { required: false },
          }),
        ],
      }),
    ],
  });
};

const selectTranslations = () => getMockTranslationsFromForm(selectForm());

export { selectForm, selectTranslations };
