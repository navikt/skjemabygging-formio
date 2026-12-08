import { dataGrid, form, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const dataGridForm = () => {
  const formNumber = 'datagrid';

  return form({
    title: 'DataGrid component test form',
    formNumber,
    path: 'datagrid',
    components: [
      panel({
        title: 'Visning',
        components: [
          dataGrid({
            label: 'Repeterende data',
            key: 'datagrid1',
            description: '<p>Beskrivelse av tabellen</p>',
            rowTitle: 'Rad',
            addAnother: 'Legg til rad',
            removeAnother: 'Fjern rad',
            components: [textField({ label: 'Navn' })],
          }),
          dataGrid({
            label: 'Standard knapper',
            key: 'datagrid2',
            components: [textField({ label: 'Verdi' })],
          }),
          dataGrid({
            label: 'Perioder',
            key: 'datagrid3',
            addAnother: 'Legg til periode',
            removeAnother: 'Fjern periode',
            validate: { maxLength: 3 },
            components: [textField({ label: 'Periode' })],
          }),
        ],
      }),
    ],
  });
};

const dataGridTranslations = () => getMockTranslationsFromForm(dataGridForm());

export { dataGridForm, dataGridTranslations };
