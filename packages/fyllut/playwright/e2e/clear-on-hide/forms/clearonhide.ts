import {
  checkbox,
  container,
  dataGrid,
  form,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

const clearOnHideForm = () => {
  const formNumber = 'clearonhide';
  return form({
    title: 'Test clear on hide',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Basic',
        key: 'basic',
        components: [
          checkbox({ label: 'Show TextField', key: 'basic-checkbox' }),
          textField({
            label: 'TextField',
            key: 'basic-textfield',
            conditional: { eq: 'true', show: true, when: 'basic-checkbox' },
          }),
        ],
      }),
      panel({
        title: 'Within Container',
        key: 'withinContainer',
        components: [
          checkbox({ label: 'Show TextField in Container', key: 'container-checkbox' }),
          container({
            key: 'container',
            conditional: { eq: 'true', show: true, when: 'container-checkbox' },
            components: [textField({ label: 'TextField', key: 'container-textfield' })],
          }),
        ],
      }),
      panel({
        title: 'Within DataGrid',
        key: 'withinDataGrid',
        components: [
          checkbox({ label: 'Show TextField in DataGrid', key: 'datagrid-checkbox' }),
          dataGrid({
            key: 'datagrid',
            conditional: { eq: 'true', show: true, when: 'datagrid-checkbox' },
            components: [textField({ label: 'TextField', key: 'datagrid-textfield' })],
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber }),
  });
};

const clearOnHideTranslations = () => getMockTranslationsFromForm(clearOnHideForm());

export { clearOnHideForm, clearOnHideTranslations };
