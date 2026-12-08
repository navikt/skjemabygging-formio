import { drivingList, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const drivingListForm = () =>
  form({
    title: 'DrivingList component test form',
    formNumber: 'drivinglist',
    path: 'drivinglist',
    components: [
      panel({
        title: 'Standard',
        components: [drivingList({ key: 'kjoreliste1' })],
      }),
      panel({
        title: 'Beskrivelse',
        components: [
          drivingList({
            key: 'kjoreliste2',
            label: 'Kjøreliste med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
    ],
  });

const drivingListTranslations = () => getMockTranslationsFromForm(drivingListForm());

export { drivingListForm, drivingListTranslations };
