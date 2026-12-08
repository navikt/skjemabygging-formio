import { defineSpecMocks, draft } from '@mocks/builders';
import { dataGridContainerForm, dataGridContainerTranslations } from './forms/datagridcontainer';

import { dataGridFieldsetsForm, dataGridFieldsetsTranslations } from './forms/datagridfieldsets';

import { dataGridForm, dataGridTranslations } from './forms/datagrid';

import { dataGridLogicForm, dataGridLogicTranslations } from './forms/datagridlogic';

import { dataGridOptionalForm, dataGridOptionalTranslations } from './forms/datagridoptional';

import { dataGridReactForm, dataGridReactTranslations } from './forms/datagridreact';

const containerForm = dataGridContainerForm();

export default defineSpecMocks({
  forms: [
    { form: dataGridForm(), translations: dataGridTranslations() },
    { form: dataGridReactForm(), translations: dataGridReactTranslations() },
    { form: dataGridOptionalForm(), translations: dataGridOptionalTranslations() },
    { form: containerForm, translations: dataGridContainerTranslations() },
    { form: dataGridLogicForm(), translations: dataGridLogicTranslations() },
    { form: dataGridFieldsetsForm(), translations: dataGridFieldsetsTranslations() },
  ],
  drafts: [
    draft(containerForm, {
      innsendingsId: 'b2c3d4e5-2f3a-4b6c-9d0e-1f2a3b4c5d6e',
      submission: {
        data: {
          visBeholderMedRepeterendeData: 'ja',
          beholderMedRepeterendeData: {
            repeterendeFelter: [
              {
                datoIDatagrid: '2025-12-31',
                tekstfeltIDatagrid1: 'Tekstfelt-verdi',
              },
              {
                datoIDatagrid: '2026-12-31',
                tekstfeltIDatagrid1: 'Tekstfelt-verdi2',
              },
            ],
          },
        },
      },
    }),
  ],
});
