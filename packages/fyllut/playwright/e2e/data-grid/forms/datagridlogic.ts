import {
  currency,
  dataGrid,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  selectBoxes,
} from '@mocks/builders/form';

const dataGridLogicForm = () =>
  form({
    title: 'Datagrid logic bug',
    formNumber: 'datagridlogic',
    path: 'datagridlogic',
    components: [
      panel({
        key: 'reisemateOgUtgifter',
        title: 'Reisemåte og utgifter',
        components: [
          dataGrid({
            addAnother: 'Legg til transportmiddel',
            key: 'transportmiddelTur',
            label: 'Transportmiddel tur',
            components: [
              selectBoxes({
                description: 'Oppgi alle transportmiddel du brukte for å komme til reisemålet.',
                key: 'transportmiddel',
                label: 'Transportmiddel',
                values: [{ label: 'Buss / trikk / t-bane', value: 'bussTrikkTBane' }],
              }),
              currency({
                conditional: {
                  show: true,
                  when: 'transportmiddelTur.transportmiddel',
                  eq: 'bussTrikkTBane',
                },
                key: 'belopForBussTrikkTBane',
                label: 'Beløp for buss / trikk / t-bane',
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datagridlogic', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridLogicTranslations = () => getMockTranslationsFromForm(dataGridLogicForm());

export { dataGridLogicForm, dataGridLogicTranslations };
