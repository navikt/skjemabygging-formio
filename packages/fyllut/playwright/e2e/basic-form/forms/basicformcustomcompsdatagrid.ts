import {
  checkbox,
  dataGrid,
  datePicker,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  navSelect,
  panel,
  radio,
} from '@mocks/builders/form';

const basicFormCustomCompsDataGrid = () =>
  form({
    title: 'Egne komponenter i datagrid',
    formNumber: 'basicformcustomcompsdatagrid',
    path: 'basicformcustomcompsdatagrid',
    components: [
      panel({
        key: 'dineopplysninger',
        title: 'Dine opplysninger',
        components: [
          checkbox({
            key: 'avkryssingsboks',
            label: 'Avkryssingsboks',
          }),
          dataGrid({
            conditional: {
              show: true,
              when: 'avkryssingsboks',
              eq: 'true',
            },
            key: 'datagrid',
            label: 'Data Grid',
            components: [
              navSelect({
                key: 'nedtrekksmeny',
                label: 'Nedtrekksmeny',
                validate: { required: true, onlyAvailableItems: false },
                values: [
                  { label: 'a', value: 'a' },
                  { label: 'b', value: 'b' },
                ],
              }),
              datePicker({
                key: 'datoDdMmAaaa',
                label: 'Dato (dd.mm.åååå)',
                validate: {
                  required: true,
                  custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
                },
              }),
              radio({
                key: 'borDuINorge',
                label: 'Bor du i Norge?',
                validate: { required: true, onlyAvailableItems: false },
                values: [
                  { label: 'Ja', value: 'ja' },
                  { label: 'Nei', value: 'nei' },
                ],
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'basicformcustomcompsdatagrid', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const basicFormCustomCompsDataGridTranslations = () => getMockTranslationsFromForm(basicFormCustomCompsDataGrid());

export { basicFormCustomCompsDataGrid, basicFormCustomCompsDataGridTranslations };
