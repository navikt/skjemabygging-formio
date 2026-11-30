import { container, dataGrid, formGroup, htmlElement, panel, radio, textField } from '../../../form-builder/components';
import form from '../../../form-builder/form/form';
import { getMockTranslationsFromForm } from '../../../form-builder/shared/utils';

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
      panel({
        title: 'Betingelse utenfor rad',
        components: [
          container({
            label: 'Utenfor rad',
            key: 'utenforRad',
            components: [
              radio({
                label: 'Vis felt i rad?',
                key: 'visFeltIRad',
                values: [
                  { value: 'ja', label: 'Ja' },
                  { value: 'nei', label: 'Nei' },
                ],
              }),
            ],
          }),
          dataGrid({
            label: 'Rader',
            key: 'datagrid6',
            components: [
              textField({
                label: 'Felt i rad',
                key: 'feltIRad',
                conditional: { show: true, when: 'utenforRad.visFeltIRad', eq: 'ja' },
              }),
            ],
          }),
        ],
      }),
      panel({
        title: 'Betingelser i rad',
        components: [
          dataGrid({
            label: 'Barn',
            key: 'datagrid5',
            components: [
              textField({ label: 'Barnets navn', key: 'barnetsNavn' }),
              radio({
                label: 'Skal barnet bo hos deg?',
                key: 'skalBarnetBoHosDeg',
                values: [
                  { value: 'ja', label: 'Ja' },
                  { value: 'nei', label: 'Nei' },
                ],
              }),
              htmlElement({
                content: '<p>Barnet bor ikke hos deg</p>',
                textDisplay: 'formPdf',
                conditional: { show: true, when: 'datagrid5.skalBarnetBoHosDeg', eq: 'nei' },
              }),
            ],
          }),
        ],
      }),
      panel({
        title: 'Tom gruppe i rad',
        components: [
          dataGrid({
            label: 'Personer',
            key: 'datagrid4',
            components: [
              textField({ label: 'Navn i rad', key: 'navnIRad' }),
              formGroup({
                label: 'Gruppe i rad',
                key: 'gruppeIRad',
                components: [
                  htmlElement({ content: '<p>Tekst som bare vises i skjemaet</p>', textDisplay: 'form' }),
                  formGroup({
                    label: 'Nestet gruppe i rad',
                    key: 'nestetGruppeIRad',
                    components: [
                      textField({
                        label: 'Valgfritt felt i nestet gruppe',
                        key: 'valgfrittFeltINestetGruppe',
                        validate: { required: false },
                      }),
                    ],
                  }),
                ],
              }),
              formGroup({
                label: 'Gruppe med tekst i rad',
                key: 'gruppeMedTekstIRad',
                components: [
                  textField({
                    label: 'Valgfritt felt i gruppe med tekst',
                    key: 'valgfrittFeltIGruppeMedTekst',
                    validate: { required: false },
                  }),
                  htmlElement({ content: '<p>Tekst som vises i oppsummeringen</p>', textDisplay: 'formPdf' }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });
};

const dataGridTranslations = () => getMockTranslationsFromForm(dataGridForm());

export { dataGridForm, dataGridTranslations };
