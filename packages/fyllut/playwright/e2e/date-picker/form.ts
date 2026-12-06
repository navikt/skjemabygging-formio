import {
  dataGrid,
  datePicker,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  panel,
} from '@mocks/builders/form';

const datePickerForm = () => {
  const formNumber = 'datepicker';

  return form({
    title: 'DatePicker component test form',
    formNumber: formNumber,
    path: 'datepicker',
    components: [
      panel({
        title: 'Visning',
        components: [
          datePicker({
            label: 'Dato (dd.mm.åååå)',
          }),
          datePicker({
            label: 'Dato med beskrivelse',
            description: '<p>Velg ønsket dato</p>',
          }),
          datePicker({
            label: 'Dato med tilleggsbeskrivelse',
            additionalDescriptionLabel: 'Mer informasjon',
            additionalDescriptionText: '<p>Utvidet informasjon om dato</p>',
          }),
          {
            ...datePicker({ label: 'Dato mellom 01.01.2020 og 30.06.2024' }),
            specificEarliestAllowedDate: '2020-01-01',
            specificLatestAllowedDate: '2024-06-30',
          },
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          datePicker({
            label: 'Dato påkrevd',
            validate: { required: true },
          }),
          datePicker({
            label: 'Dato ikke påkrevd',
            validate: { required: false },
          }),
          {
            ...datePicker({ label: 'Dato fra og med 10.01.2025' }),
            specificEarliestAllowedDate: '2025-01-10',
          },
          {
            ...datePicker({ label: 'Dato til og med 20.01.2025' }),
            specificLatestAllowedDate: '2025-01-20',
          },
        ],
      }),
    ],
  });
};

const datePickerTranslations = () => getMockTranslationsFromForm(datePickerForm());

const datePickerCrossPageForm = () =>
  form({
    title: 'Cross-page date references',
    formNumber: 'datepickercrosspage',
    path: 'datepickercrosspage',
    components: [
      panel({
        key: 'start',
        title: 'Start',
        components: [datePicker({ key: 'startDate', label: 'Start date', validate: { required: true } })],
      }),
      panel({
        key: 'end',
        title: 'End',
        components: [
          datePicker({
            key: 'endDate',
            label: 'End date',
            beforeDateInputKey: 'startDate',
            mayBeEqual: false,
          }),
          datePicker({
            key: 'inclusiveEndDate',
            label: 'Inclusive end date',
            beforeDateInputKey: 'startDate',
            mayBeEqual: true,
          }),
        ],
      }),
    ],
  });

const datePickerCrossPageTranslations = () => getMockTranslationsFromForm(datePickerCrossPageForm());

const datePickerAdvancedForm = () =>
  form({
    title: 'DatePicker advanced',
    formNumber: 'datepickeradvanced',
    path: 'datepickeradvanced',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [
          htmlElement({
            content: 'Brukes til å teste NavDatepicker',
            key: 'veiledningstekst',
          }),
          datePicker({
            key: 'tilfeldigDato',
            label: 'Tilfeldig dato',
            validate: {
              required: true,
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          datePicker({
            beforeDateInputKey: 'tilfeldigDato',
            key: 'datoMedValideringMotAnnetDatofelt',
            label: 'Dato med validering mot annet datofelt',
            validate: {
              required: false,
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          datePicker({
            beforeDateInputKey: 'tilfeldigDato',
            key: 'datoMedValideringMotAnnetDatofeltKanVaereLik',
            label: 'Dato med validering mot annet datofelt (kan være lik)',
            mayBeEqual: true,
            validate: {
              required: false,
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          datePicker({
            key: 'datoMedValideringAvTidligstOgSenest',
            label: 'Dato med validering av tidligst og senest',
            specificEarliestAllowedDate: '2023-08-01',
            specificLatestAllowedDate: '2023-08-31',
            validate: {
              required: false,
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          datePicker({
            key: 'datoMedValideringAvAntallDagerTilbakeEllerFramover',
            label: 'Dato med validering av antall dager tilbake eller framover',
            earliestAllowedDate: -10,
            latestAllowedDate: 5,
            validate: {
              required: false,
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          datePicker({
            key: 'datoMedIntervallTidligereEnnDagensDato',
            label: 'Dato med intervall tidligere enn dagens dato',
            earliestAllowedDate: -5000,
            latestAllowedDate: -3000,
            validate: {
              required: false,
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          datePicker({
            key: 'datoMedIntervallSenereEnnDagensDato',
            label: 'Dato med intervall senere enn dagens dato',
            earliestAllowedDate: 3000,
            latestAllowedDate: 5000,
            validate: {
              required: false,
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          dataGrid({
            key: 'datagridDato',
            label: 'Datagrid',
            components: [
              datePicker({
                key: 'gridFrom',
                label: 'Grid fra',
                validate: {
                  required: false,
                },
              }),
              datePicker({
                beforeDateInputKey: 'datagridDato.gridFrom',
                key: 'gridTo',
                label: 'Grid til',
                validate: {
                  required: false,
                },
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datepickeradvanced', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const datePickerAdvancedTranslations = () => getMockTranslationsFromForm(datePickerAdvancedForm());

export {
  datePickerAdvancedForm,
  datePickerAdvancedTranslations,
  datePickerCrossPageForm,
  datePickerCrossPageTranslations,
  datePickerForm,
  datePickerTranslations,
};
