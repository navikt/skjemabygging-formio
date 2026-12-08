import {
  container,
  dataGrid,
  datePicker,
  htmlElement,
  panel,
  radio,
  textField,
} from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const datagridContainerForm = () =>
  form({
    title: 'Container med datagrid',
    formNumber: 'containerdatagrid123',
    path: 'containerdatagrid123',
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
    properties: formProperties({ formNumber: 'containerdatagrid123', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const datagridContainerTranslations = () => getMockTranslationsFromForm(datagridContainerForm());

export { datagridContainerForm, datagridContainerTranslations };
