import { form, formProperties, getMockTranslationsFromForm, panel, year } from '@mocks/builders/form';

const yearForm = () => {
  const formNumber = 'year';

  return form({
    title: 'Year component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          {
            ...year({ label: 'Årstall' }),
            inputType: undefined,
          },
          year({
            label: 'Årstall med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          year({ label: 'Årstall påkrevd', validate: { required: true } }),
          year({ label: 'Årstall ikke påkrevd', validate: { required: false } }),
          year({ label: 'Årstall tidligst 2000', validate: { required: false, minYear: 2000 } }),
          year({ label: 'Årstall senest 2030', validate: { required: false, maxYear: 2030 } }),
        ],
      }),
    ],
    properties: formProperties({ formNumber, submissionTypes: ['PAPER', 'DIGITAL'] }),
  });
};

const yearTranslations = () => getMockTranslationsFromForm(yearForm());

export { yearForm, yearTranslations };
