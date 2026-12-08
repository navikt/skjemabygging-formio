import { checkbox, dataGrid, datePicker, navSelect, panel, radio } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const generalDatagridForm = () =>
  form({
    title: 'Egne komponenter i datagrid',
    formNumber: 'customcompsdatagrid',
    path: 'customcompsdatagrid',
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
    properties: formProperties({ formNumber: 'customcompsdatagrid', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const generalDatagridTranslations = () => getMockTranslationsFromForm(generalDatagridForm());

export { generalDatagridForm, generalDatagridTranslations };
