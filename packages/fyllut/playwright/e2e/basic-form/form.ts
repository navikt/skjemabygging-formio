import {
  alert,
  attachment,
  checkbox,
  container,
  countrySelect,
  currencySelect,
  dataGrid,
  datePicker,
  firstName,
  form,
  formGroup,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  monthPicker,
  nationalIdentityNumber,
  navSelect,
  panel,
  radio,
  surname,
  textField,
} from '@mocks/builders/form';

const identityChoiceKey = 'harDuNorskFodselsnummerEllerDNummer';

const basicForm = () =>
  form({
    title: 'Skjema for Cypress-testing',
    formNumber: 'CYPRESS-101',
    path: 'basicform',
    components: [
      panel({
        title: 'Veiledning',
        key: 'veiledning',
        components: [
          htmlElement({ key: 'veiledningstekst', content: 'Her skal det stå litt informasjon om søknaden' }),
        ],
      }),
      panel({
        title: 'Dine opplysninger',
        key: 'dineOpplysninger',
        components: [
          navSelect({
            key: 'oppgiTittel',
            label: 'Tittel',
            validate: { required: true },
            values: [
              { label: 'Herr', value: 'herr' },
              { label: 'Fru', value: 'fru' },
              { label: 'Frøken', value: 'froeken' },
            ],
          }),
          firstName({ key: 'fornavn', prefill: true, prefillKey: 'sokerFornavn', protectedApiKey: true }),
          surname({ key: 'etternavn', prefill: true, prefillKey: 'sokerEtternavn', protectedApiKey: true }),
          radio({
            key: identityChoiceKey,
            label: 'Har du norsk fødselsnummer eller D-nummer?',
            customConditional: `show = !data.fodselsnummerDNummerSoker || data.${identityChoiceKey}`,
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          nationalIdentityNumber({
            key: 'fodselsnummerDNummerSoker',
            label: 'Fødselsnummer / D-nummer',
            customConditional: `show = data.${identityChoiceKey} === "ja" || (data.fodselsnummerDNummerSoker && !data.${identityChoiceKey})`,
            prefill: true,
            prefillKey: 'sokerIdentifikasjonsnummer',
            protectedApiKey: true,
            mask: false,
            inputFormat: 'plain',
            inputMask: '',
            displayMask: '',
            truncateMultipleSpaces: false,
            validate: { required: true },
          }),
          datePicker({
            conditional: { show: true, when: identityChoiceKey, eq: 'nei' },
            key: 'fodselsdatoDdMmAaaaSoker',
            label: 'Fødselsdato (dd.mm.åååå)',
            validate: {
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          radio({
            conditional: { show: true, when: identityChoiceKey, eq: 'nei' },
            key: 'borDuINorge',
            label: 'Bor du i Norge?',
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          radio({
            conditional: { show: true, when: 'borDuINorge', eq: 'ja' },
            key: 'vegadresseEllerPostboksadresse',
            label: 'Er kontaktadressen en vegadresse eller postboksadresse?',
            values: [
              { label: 'Vegadresse', value: 'vegadresse' },
              { label: 'Postboksadresse', value: 'postboksadresse' },
            ],
          }),
          formGroup({
            conditional: { show: true, when: 'vegadresseEllerPostboksadresse', eq: 'vegadresse' },
            key: 'navSkjemagruppeVegadresse',
            label: 'Kontaktadresse',
            legend: 'Kontaktadresse',
            components: [
              container({
                hideLabel: true,
                key: 'norskVegadresse',
                label: 'Kontaktadresse',
                components: [
                  textField({ key: 'vegadresseSoker', label: 'Vegadresse' }),
                  textField({ key: 'postnrSoker', label: 'Postnummer' }),
                  textField({ key: 'poststedSoker', label: 'Poststed' }),
                ],
              }),
              datePicker({
                key: 'gyldigFraDatoDdMmAaaa1',
                label: 'Gyldig fra (dd.mm.åååå)',
                validate: {
                  custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
                },
              }),
            ],
          }),
          monthPicker({ key: 'velgMaaned', label: 'Velg måned' }),
          alert({
            key: 'eksempelOversettelse1',
            content: '<span>Eksempel</span> Oversettelse',
          }),
          alert({
            key: 'eksempelOversettelse2',
            content: '<span>Eksempel</span> <span>Oversettelse</span>',
          }),
        ],
      }),
      panel({
        title: 'Vedlegg',
        key: 'vedlegg',
        isAttachmentPanel: true,
        components: [attachment({ key: 'annenDokumentasjon', attachmentType: 'other', validate: { required: true } })],
      }),
    ],
    properties: formProperties({
      formNumber: 'CYPRESS-101',
      submissionTypes: ['PAPER', 'DIGITAL'],
    }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const basicFormTranslations = () => getMockTranslationsFromForm(basicForm());

const basicFormCustomComps = () =>
  form({
    title: 'Cypress sjekker egne komponenter',
    formNumber: 'basicformcustomcomps',
    path: 'basicformcustomcomps',
    components: [
      panel({
        key: 'dineopplysninger',
        title: 'Dine opplysninger',
        components: [
          textField({
            autocomplete: 'given-name',
            key: 'fornavn',
            label: 'Fornavn',
          }),
          countrySelect({
            key: 'landvelger',
            label: 'I hvilket land bor du?',
          }),
          {
            ...currencySelect({
              key: 'valutavelger',
              label: 'Velg valuta',
            }),
            data: {
              url: '/fyllut/api/common-codes/currencies?lang=nb',
            },
            defaultValue: null,
            valueProperty: '',
          },
          navSelect({
            key: 'velgInstrument',
            label: 'Velg instrument',
            validate: { required: false },
            values: [
              { label: 'Piano', value: 'piano' },
              { label: 'Gitar', value: 'gitar' },
              { label: 'Trekkspill', value: 'trekkspill' },
              { label: 'Trommer', value: 'trommer' },
            ],
          }),
          datePicker({
            key: 'gyldigFraDato',
            label: 'Gyldig fra dato',
            validate: {
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          radio({
            defaultValue: 'fersken',
            key: 'velgFrukt',
            label: 'Velg frukt',
            values: [
              { label: 'Banan', value: 'banan' },
              { label: 'Eple', value: 'eple' },
              { label: 'Vannmelon', value: 'vannmelon' },
              { label: 'Fersken', value: 'fersken' },
            ],
          }),
        ],
      }),
      panel({
        isAttachmentPanel: true,
        key: 'vedlegg',
        title: 'Vedlegg',
        components: [
          attachment({
            attachmentValues: [
              { value: 'leggerVedNaa', label: 'Ja, jeg legger det ved denne søknaden.' },
              { value: 'ettersender', label: 'Jeg ettersender dokumentasjonen senere.' },
            ],
            description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
            key: 'annenDokumentasjon1',
            label: 'Annen dokumentasjon',
            properties: {
              vedleggstittel: 'Annet',
              vedleggskode: 'N6',
              vedleggErValgfritt: 'ja',
            },
          }),
          attachment({
            attachmentValues: [
              { value: 'leggerVedNaa', label: 'Jeg legger det ved denne søknaden (anbefalt)' },
              {
                value: 'ettersender',
                label:
                  'Jeg ettersender dokumentasjonen senere (jeg er klar over at Nav ikke kan behandle søknaden før jeg har levert dokumentasjonen)',
              },
              { value: 'levertTidligere', label: 'Jeg har levert denne dokumentasjonen tidligere' },
            ],
            key: 'bekreftelsePaSkoleplass1',
            label: 'Bekreftelse på skoleplass',
            properties: {
              vedleggstittel: 'Bekreftelse fra skole',
              vedleggskode: 'O9',
              vedleggErValgfritt: 'ja',
            },
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'basicformcustomcomps', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const basicFormCustomCompsTranslations = () => getMockTranslationsFromForm(basicFormCustomComps());

const basicFormCustomCompsDataGrid = () =>
  form({
    title: 'Egne komponenter i datagrid',
    formNumber: 'basicformcustomcompsdatagrid',
    path: 'basicformcustomcompsdatagrid',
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
    properties: formProperties({ formNumber: 'basicformcustomcompsdatagrid', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const basicFormCustomCompsDataGridTranslations = () => getMockTranslationsFromForm(basicFormCustomCompsDataGrid());

export {
  basicForm,
  basicFormCustomComps,
  basicFormCustomCompsDataGrid,
  basicFormCustomCompsDataGridTranslations,
  basicFormCustomCompsTranslations,
  basicFormTranslations,
};
