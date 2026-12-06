import { defineSpecMocks, draft } from '@mocks/builders';
import {
  dataGridContainerForm,
  dataGridContainerTranslations,
  dataGridFieldsetsForm,
  dataGridFieldsetsTranslations,
  dataGridForm,
  dataGridLogicForm,
  dataGridLogicTranslations,
  dataGridOptionalForm,
  dataGridOptionalTranslations,
  dataGridReactForm,
  dataGridReactTranslations,
  dataGridTranslations,
} from './form';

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
