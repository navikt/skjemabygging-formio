import { dataGrid, panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const dataGridForm = () => {
  const formNumber = 'datagrid';

  return form({
    title: 'DataGrid component test form',
    formNumber: formNumber,
    path: formNumber,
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
