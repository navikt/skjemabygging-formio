import {
  accordion,
  accountNumber,
  activites,
  address,
  addressValidity,
  alert,
  attachment,
  checkbox,
  container,
  countrySelect,
  currency,
  currencySelect,
  dataFetcher,
  dataGrid,
  datePicker,
  email,
  firstName,
  form,
  formGroup,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  iban,
  identity,
  maalgruppe,
  monthPicker,
  nationalIdentityNumber,
  navSelect,
  number,
  organizationNumber,
  panel,
  phoneNumber,
  radio,
  row,
  select,
  selectBoxes,
  surname,
  textArea,
  textField,
  year,
  yourInformation,
} from '@mocks/builders/form';

const optional = { validate: { required: false } };

const summaryPageDownloadForm = () =>
  form({
    title: 'Summary page attachment download test form',
    formNumber: 'summarypagedownload',
    path: 'summarypagedownload',
    components: [
      panel({ title: 'Visning', components: [] }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            key: 'vedleggUploadOnly',
            attachmentType: 'default',
            label: 'Vedlegg upload-only',
            validate: { required: true },
            attachmentValues: {
              nav: { enabled: false, additionalDocumentation: {} },
              andre: { enabled: false, additionalDocumentation: {} },
              harIkke: { enabled: false, additionalDocumentation: {} },
              ettersender: { enabled: false, showDeadline: false, additionalDocumentation: { enabled: false } },
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              levertTidligere: { enabled: false, additionalDocumentation: { enabled: false } },
            },
          }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'summarypagedownload',
      submissionTypes: ['DIGITAL', 'DIGITAL_NO_LOGIN'],
    }),
  });

const summaryPageDownloadTranslations = () => getMockTranslationsFromForm(summaryPageDownloadForm());

const summaryPageComponentsForm = () =>
  form({
    title: 'Summary page components',
    formNumber: 'summarypagecomponents',
    path: 'summarypagecomponents',
    components: [
      panel({
        ...optional,
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation({ components: [identity({ ...optional })] })],
      }),
      panel({
        ...optional,
        title: 'Standard felter',
        components: [
          textField({ ...optional, label: 'Tekstfelt' }),
          textArea({ ...optional, label: 'Tekstområde' }),
          number({ ...optional, label: 'Tall' }),
          checkbox({ ...optional, label: 'Avkryssingsboks' }),
          selectBoxes({
            ...optional,
            label: 'Flervalg',
            values: [
              { label: 'Ja', value: 'true' },
              { label: 'Nei', value: 'false' },
            ],
          }),
          navSelect({
            ...optional,
            label: 'Nedtrekksmeny (navSelect)',
            values: [
              { label: 'Ja', value: 'yes' },
              { label: 'Nei', value: 'false' },
            ],
          }),
          select({
            ...optional,
            label: 'Nedtrekksmeny (select)',
            values: [
              { label: 'Ja', value: 'yes' },
              { label: 'Nei', value: 'false' },
            ],
          }),
          select({
            ...optional,
            label: 'Nedtrekksmeny (select HTML5)',
            widget: 'html5',
            values: [
              { label: '0,50', value: '0.50' },
              { label: '0,25', value: '0.25' },
              { label: '0,00', value: '0.00' },
              { label: '-0,25', value: '-0.25' },
              { label: '-0,50', value: '-0.50' },
            ],
          }),
          radio({
            ...optional,
            label: 'Radiopanel',
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          alert({ ...optional, content: '<p>Alert info</p>', textDisplay: 'form' }),
          alert({ ...optional, content: '<p>Alert suksess</p>', alerttype: 'success', textDisplay: 'formPdf' }),
          alert({ ...optional, content: '<p>Alert error</p>', alerttype: 'error', textDisplay: 'pdf' }),
          htmlElement({
            ...optional,
            content: '<p>HTML Blokk</p>',
            additionalDescriptionText: '<p>Utvidet beskrivelse på html blokk</p>',
            additionalDescriptionLabel: 'Les mer',
            textDisplay: 'formPdf',
          }),
          accordion({
            ...optional,
            label: 'Trekkspill',
            accordionValues: [
              { title: 'En', content: '<p>Tekst en</p>' },
              { title: 'To', content: '<p>Tekst to</p>' },
            ],
          }),
        ],
      }),
      panel({
        ...optional,
        title: 'Person',
        components: [
          nationalIdentityNumber({ ...optional }),
          firstName({ ...optional }),
          surname({ ...optional }),
          address({ ...optional }),
          addressValidity({ ...optional }),
          textField({ ...optional, label: 'Vegadresse', autocomplete: 'street-address' }),
          textField({ ...optional, label: 'Postnummer', autocomplete: 'postal-code' }),
          textField({ ...optional, label: 'Poststed', autocomplete: 'address-level2' }),
          countrySelect({ ...optional }),
          email({ ...optional }),
          phoneNumber({ ...optional }),
          textField({ ...optional, label: 'Statsborgerskap' }),
        ],
      }),
      panel({
        ...optional,
        title: 'Penger og konto',
        components: [
          currency({ ...optional }),
          row({
            ...optional,
            label: 'Angi valuta og beløp',
            components: [currencySelect({ ...optional }), number({ ...optional, label: 'Beløp' })],
          }),
          accountNumber({ ...optional }),
          iban({ ...optional }),
          currencySelect({ ...optional }),
        ],
      }),
      panel({
        ...optional,
        title: 'Bedrift / organisasjon',
        components: [organizationNumber({ ...optional }), textField({ ...optional, label: 'Arbeidsgiver' })],
      }),
      panel({
        ...optional,
        title: 'Dato og tid',
        components: [
          datePicker({ ...optional }),
          textField({ ...optional, label: 'Klokkeslett (tt:mm)' }),
          monthPicker({ ...optional }),
          year({ ...optional }),
        ],
      }),
      panel({
        ...optional,
        title: 'Gruppering',
        components: [
          container({
            ...optional,
            label: 'Beholder',
            components: [
              formGroup({
                ...optional,
                label: 'Skjemagruppe 1',
                components: [
                  textField({ ...optional, label: 'Tekstfelt skjemagruppe 1' }),
                  dataGrid({
                    ...optional,
                    label: 'Skjemagruppe 2',
                    components: [textField({ ...optional, label: 'Tekstfelt skjemagruppe 2' })],
                  }),
                ],
              }),
              dataGrid({
                ...optional,
                label: 'Repeterende data',
                components: [textField({ ...optional, label: 'Tekstfelt repeterende data' })],
              }),
            ],
          }),
        ],
      }),
      panel({
        ...optional,
        title: 'Andre',
        components: [
          checkbox({
            ...optional,
            label: 'Jeg bekrefter at jeg vil svare så riktig som jeg kan.',
            key: 'confirmationcheckbox',
          }),
          container({
            ...optional,
            label: 'Aktiviteter og målgruppe',
            components: [activites({ ...optional }), maalgruppe({ ...optional })],
          }),
          dataFetcher({ ...optional, dataFetcherSourceId: 'activities' }),
        ],
      }),
      panel({
        ...optional,
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            ...optional,
            attachmentType: 'default',
            attachmentValues: {
              leggerVedNaa: {
                enabled: true,
                additionalDocumentation: {
                  label: 'Mer info',
                  enabled: true,
                  description: 'Vennligst gi oss mer info',
                },
              },
            },
          }),
          attachment({ ...optional, attachmentType: 'other' }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'summarypagecomponents',
      signatures: {
        values: [
          { label: 'Eier', description: 'Viktig1' },
          { label: 'Deleier', description: 'Viktig2' },
        ],
      },
    }),
  });

const summaryPageComponentsTranslations = () => {
  const baseTranslations = getMockTranslationsFromForm(summaryPageComponentsForm());
  return {
    ...baseTranslations,
    data: {
      ...baseTranslations.data,
      i18n: {
        ...baseTranslations.data.i18n,
        'Summary page components': 'Summary page components',
        Person: 'Person',
        'Standard felter': 'Standard fields',
        Tekstfelt: 'Text field',
        Tekstområde: 'Text area',
        Tall: 'Number',
        Avkryssingsboks: 'Checkbox',
        Flervalg: 'Multiple choice',
        'Nedtrekksmeny (navSelect)': 'Dropdown (navSelect)',
        'Nedtrekksmeny (select)': 'Dropdown (select)',
        'Nedtrekksmeny (select HTML5)': 'Dropdown (select HTML5)',
        Radiopanel: 'Radio panel',
        'HTML Blokk': 'HTML Block',
        '<p>HTML Blokk</p>': '<p>HTML Block</p>',
        'Alert suksess': 'Alert success',
        'Alert error': 'Alert error',
        '<p>Alert suksess</p>': '<p>Alert success</p>',
        '<p>Alert error</p>': '<p>Alert error</p>',
        'Penger og konto': 'Money and account',
        Beløp: 'Amount',
        Kontonummer: 'Account number',
        'Bedrift / organisasjon': 'Company / organization',
        Organisasjonsnummer: 'Organisation number',
        Arbeidsgiver: 'Employer',
        'Dato og tid': 'Date and time',
        Dato: 'Date',
        'Dato (dd.mm.åååå)': 'Date',
        'Klokkeslett (tt:mm)': 'Time',
        Månedsvelger: 'Month picker',
        'Månedsvelger (mm.åååå)': 'Month picker',
        År: 'Year',
        Årstall: 'Year',
        Gruppering: 'Grouping',
        Beholder: 'Container',
        'Skjemagruppe 1': 'Form group 1',
        'Skjemagruppe 2': 'Form group 2',
        'Tekstfelt skjemagruppe 1': 'Text field form group 1',
        'Tekstfelt skjemagruppe 2': 'Text field form group 2',
        'Repeterende data': 'Repeating data',
        'Tekstfelt repeterende data': 'Text field repeating data',
        Andre: 'Other',
        'Jeg bekrefter at jeg vil svare så riktig som jeg kan.': 'I confirm that I will answer as accurately as I can',
        'Aktiviteter og målgruppe': 'Activities and target group',
        Adresse: 'Address',
        Vegadresse: 'Street address',
        Postnummer: 'Postal code',
        Poststed: 'City',
        'Gyldig fra (dd.mm.åååå)': 'Valid from',
        'Gyldig til (dd.mm.åååå)': 'Valid to',
        'Velg land': 'Select country',
        Land: 'Select country',
        'E-post': 'E-mail',
        Telefonnummer: 'Telephone number',
        Statsborgerskap: 'Citizenship',
        'Velg valuta': 'Select currency',
        'Norsk krone (NOK)': 'Norwegian krone (NOK)',
        'Svensk krone (SEK)': 'Swedish krona (SEK)',
        'Mer info': 'More info',
        'Vennligst gi oss mer info': 'Please give us more info',
        'Les mer': 'Read more',
        '<p>Utvidet beskrivelse på html blokk</p>': '<p>Extended description for HTML block</p>',
      },
    },
  };
};

export {
  summaryPageComponentsForm,
  summaryPageComponentsTranslations,
  summaryPageDownloadForm,
  summaryPageDownloadTranslations,
};
