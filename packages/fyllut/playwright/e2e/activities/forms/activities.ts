import { activites, form, formProperties, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const activitiesForm = () =>
  form({
    title: 'Activities component test form',
    formNumber: 'activities',
    path: 'activities',
    components: [
      panel({
        title: 'Visning',
        components: [
          activites({ key: 'aktivitet1' }),
          activites({
            key: 'aktivitet2',
            label: 'Aktivitet med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'activities', submissionTypes: ['DIGITAL'] }),
  });

const activitiesTranslations = () => getMockTranslationsFromForm(activitiesForm());

export { activitiesForm, activitiesTranslations };
