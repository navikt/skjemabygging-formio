import {
  attachment,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  monthPicker,
  panel,
} from '@mocks/builders/form';

const monthPickerForm = () => {
  const formNumber = 'monthpicker';

  return form({
    title: 'MonthPicker component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          monthPicker(),
          monthPicker({
            label: 'MonthPicker med beskrivelse',
            description: '<p>Beskrivelse</p>',
            additionalDescriptionText: '<p>Utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          monthPicker({ label: 'MonthPicker påkrevd', validate: { required: true } }),
          monthPicker({ label: 'MonthPicker 2020 og senere', validate: { minYear: 2020 } }),
          monthPicker({ label: 'MonthPicker 2030 og tidligere', validate: { maxYear: 2030 } }),
          monthPicker({ label: 'MonthPicker senere enn 5 år tilbake i tid', earliestAllowedDate: -5 }),
          monthPicker({ label: 'MonthPicker tidligere enn om 4 år', latestAllowedDate: 4 }),
        ],
      }),
    ],
  });
};

const monthPickerTranslations = () => getMockTranslationsFromForm(monthPickerForm());

const monthPickerDraftForm = () =>
  form({
    title: 'Monthpicker test',
    formNumber: 'monthpickerdraft',
    path: 'monthpickerdraft',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [
          monthPicker({
            key: 'requiredMonthPicker',
            label: 'Required monthPicker',
            validate: { required: true },
          }),
          monthPicker({
            key: 'minMaxMonthPicker',
            label: 'Min/max monthPicker',
            validate: { required: false, minYear: 2020, maxYear: 2024 },
          }),
          monthPicker({
            key: 'relativeMonthPicker',
            label: 'Relative monthPicker',
            earliestAllowedDate: -5,
            latestAllowedDate: 3,
            validate: { required: false },
          }),
          monthPicker({
            key: 'relativeMonthPickerWithTodayAsBase',
            label: 'Relative monthPicker (with today as base)',
            earliestAllowedDate: -9,
            latestAllowedDate: 0,
            validate: { required: false },
          }),
          monthPicker({
            key: 'monthpickerWithRangeInThePast',
            label: 'MonthPicker with range in the past',
            validate: { required: false, minYear: 1995, maxYear: 2003 },
          }),
        ],
      }),
      panel({
        isAttachmentPanel: true,
        key: 'vedlegg',
        title: 'Vedlegg',
        components: [
          attachment({
            attachmentType: 'other',
            attachmentValues: {
              leggerVedNaa: { enabled: true },
              ettersender: { enabled: true },
              nei: { enabled: true },
            },
            description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
            key: 'annenDokumentasjon',
            label: 'Annen dokumentasjon',
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'monthpickerdraft', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const monthPickerDraftTranslations = () => getMockTranslationsFromForm(monthPickerDraftForm());

export { monthPickerDraftForm, monthPickerDraftTranslations, monthPickerForm, monthPickerTranslations };
