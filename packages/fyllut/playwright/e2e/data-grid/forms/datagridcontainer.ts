import {
  container,
  dataGrid,
  datePicker,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  panel,
  radio,
  textField,
} from '@mocks/builders/form';

const dataGridContainerForm = () =>
  form({
    title: 'Container med datagrid',
    formNumber: 'datagridcontainer',
    path: 'datagridcontainer',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [
          htmlElement({
            content: 'Her skal det stå en veiledningstekst for søknaden',
            key: 'veiledningstekst',
          }),
        ],
      }),
      panel({
        key: 'page3',
        title: 'Betinget beholder med repeterende data',
        components: [
          radio({
            key: 'visBeholderMedRepeterendeData',
            label: 'Vis beholder med repeterende data',
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          container({
            conditional: {
              show: true,
              when: 'visBeholderMedRepeterendeData',
              eq: 'ja',
            },
            hideLabel: true,
            key: 'beholderMedRepeterendeData',
            label: 'Beholder med repeterende data',
            components: [
              dataGrid({
                key: 'repeterendeFelter',
                label: 'Repeterende felter',
                validate: { required: true },
                components: [
                  textField({
                    key: 'tekstfeltIDatagrid1',
                    label: 'Tekstfelt i datagrid',
                    validate: { required: true },
                  }),
                  datePicker({
                    key: 'datoIDatagrid',
                    label: 'Dato i datagrid',
                    validate: {
                      required: true,
                      custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
                    },
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datagridcontainer', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridContainerTranslations = () => getMockTranslationsFromForm(dataGridContainerForm());

export { dataGridContainerForm, dataGridContainerTranslations };
