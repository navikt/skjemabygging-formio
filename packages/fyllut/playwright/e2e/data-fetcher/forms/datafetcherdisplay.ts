import { dataFetcher, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const dataFetcherDisplayForm = () =>
  form({
    title: 'DataFetcher component test form',
    formNumber: 'datafetcherdisplay',
    path: 'datafetcherdisplay',
    components: [
      panel({
        title: 'Visning',
        components: [
          dataFetcher({ key: 'aktivitet1', dataFetcherSourceId: 'activities' }),
          dataFetcher({
            key: 'aktivitet2',
            dataFetcherSourceId: 'activities',
            label: 'Aktivitetsvelger med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
          dataFetcher({
            key: 'aktivitet3',
            dataFetcherSourceId: 'activities',
            label: 'Aktivitetsvelger med annet',
            showOther: true,
          }),
        ],
      }),
    ],
  });

const dataFetcherDisplayTranslations = () => getMockTranslationsFromForm(dataFetcherDisplayForm());

export { dataFetcherDisplayForm, dataFetcherDisplayTranslations };
