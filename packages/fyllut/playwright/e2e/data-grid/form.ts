import {
  accountNumber,
  alert,
  checkbox,
  container,
  currency,
  dataGrid,
  datePicker,
  form,
  formGroup,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  iban,
  nationalIdentityNumber,
  navSelect,
  number,
  organizationNumber,
  panel,
  radio,
  selectBoxes,
  textArea,
  textField,
} from '@mocks/builders/form';

const dataGridForm = () => {
  const formNumber = 'datagrid';

  return form({
    title: 'DataGrid component test form',
    formNumber,
    path: 'datagrid',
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
    ],
  });
};

const dataGridTranslations = () => getMockTranslationsFromForm(dataGridForm());

const dataGridReactForm = () =>
  form({
    title: 'Testskjema med datagrid og react-komponenter',
    formNumber: 'datagridreact',
    path: 'datagridreact',
    components: [
      panel({
        key: 'datagridMedReact',
        title: 'Datagrid med react',
        components: [
          dataGrid({
            key: 'datagrid',
            label: 'Repeterende data',
            validate: { required: true },
            components: [
              checkbox({
                key: 'avkryssingsboksInniDatagrid',
                label: 'Avkryssingsboks inni datagrid',
                validate: { required: false },
              }),
              datePicker({
                key: 'datoInniDatagrid',
                label: 'Dato inni datagrid',
                validate: {
                  required: true,
                  custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
                },
              }),
              navSelect({
                key: 'nedtrekksmenyInniDatagrid',
                label: 'Nedtrekksmeny inni datagrid',
                validate: { required: true, onlyAvailableItems: true },
                values: [
                  { label: 'Buss', value: 'buss' },
                  { label: 'Bil', value: 'bil' },
                  { label: 'Ferge', value: 'ferge' },
                ],
              }),
              radio({
                key: 'radiopanelInniDatagrid',
                label: 'Radiopanel inni datagrid',
                validate: { required: true },
                values: [
                  { label: 'Ja', value: 'ja' },
                  { label: 'Nei', value: 'nei' },
                ],
              }),
              textArea({
                key: 'tekstomradeInniDatagrid',
                label: 'Tekstområde inni datagrid',
                validate: { required: true },
              }),
              textField({
                key: 'tekstfelt-inni-datagrd',
                label: 'Tekstfelt inni datagrid',
                validate: { required: true },
              }),
              iban({
                key: 'iban',
                label: 'IBAN',
                validate: { required: true },
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datagridreact', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridReactTranslations = () => getMockTranslationsFromForm(dataGridReactForm());

const dataGridOptionalForm = () =>
  form({
    title: 'Testskjema med datagrid',
    formNumber: 'datagridoptional',
    path: 'datagridoptional',
    components: [
      panel({
        key: 'datagridMedValgfrieFelter',
        title: 'Datagrid med valgfrie felter',
        components: [
          dataGrid({
            key: 'valgfrieFelter1',
            label: 'Valgfrie felter',
            validate: { required: false },
            components: [
              textField({
                key: 'tekstfelt',
                label: 'Tekstfelt',
                validate: { required: false },
              }),
              nationalIdentityNumber({
                key: 'fodselsnummerDNummer',
                label: 'Fødselsnummer eller d-nummer',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateFnrNew(input)',
                },
              }),
              accountNumber({
                key: 'kontoNummer',
                label: 'Kontonummer',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateAccountNumber(input)',
                },
              }),
              iban({
                key: 'iban',
                label: 'IBAN',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateIban(input);',
                },
              }),
              organizationNumber({
                key: 'orgNr',
                label: 'Organisasjonsnummer',
                validate: {
                  required: false,
                  custom: 'valid = instance.validateOrganizationNumber(input)',
                },
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datagridoptional', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridOptionalTranslations = () => getMockTranslationsFromForm(dataGridOptionalForm());

const dataGridContainerForm = () =>
  form({
    title: 'Container med datagrid',
    formNumber: 'datagridcontainer',
    path: 'datagridcontainer',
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
    properties: formProperties({ formNumber: 'datagridcontainer', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridContainerTranslations = () => getMockTranslationsFromForm(dataGridContainerForm());

const dataGridLogicForm = () =>
  form({
    title: 'Datagrid logic bug',
    formNumber: 'datagridlogic',
    path: 'datagridlogic',
    components: [
      panel({
        key: 'reisemateOgUtgifter',
        title: 'Reisemåte og utgifter',
        components: [
          dataGrid({
            addAnother: 'Legg til transportmiddel',
            key: 'transportmiddelTur',
            label: 'Transportmiddel tur',
            components: [
              selectBoxes({
                description: 'Oppgi alle transportmiddel du brukte for å komme til reisemålet.',
                key: 'transportmiddel',
                label: 'Transportmiddel',
                values: [{ label: 'Buss / trikk / t-bane', value: 'bussTrikkTBane' }],
              }),
              currency({
                conditional: {
                  show: true,
                  when: 'transportmiddelTur.transportmiddel',
                  eq: 'bussTrikkTBane',
                },
                key: 'belopForBussTrikkTBane',
                label: 'Beløp for buss / trikk / t-bane',
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datagridlogic', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridLogicTranslations = () => getMockTranslationsFromForm(dataGridLogicForm());

const dataGridFieldsetsForm = () =>
  form({
    title: 'Datagrid med skjemagruppe',
    formNumber: 'datagridfieldsets',
    path: 'datagridfieldsets',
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
        key: 'diverse',
        title: 'Diverse',
        components: [
          dataGrid({
            key: 'maltider',
            label: 'Måltider',
            components: [
              textField({
                key: 'kortBeskrivelse',
                label: 'Kort beskrivelse',
              }),
              selectBoxes({
                key: 'ingredienser',
                label: 'Ingredienser',
                values: [
                  { label: 'Melk', value: 'melk' },
                  { label: 'Brød', value: 'brod' },
                  { label: 'Skinke', value: 'skinke' },
                  { label: 'Kefir', value: 'kefir' },
                  { label: 'Avokado', value: 'avokado' },
                ],
              }),
              radio({
                customConditional: 'show = row.ingredienser.melk || row.ingredienser.kefir;',
                key: 'kjopteDuVareneRettFraBonden',
                label: 'Kjøpte du varene rett fra bonden?',
                values: [
                  { label: 'Ja', value: 'ja' },
                  { label: 'Nei', value: 'nei' },
                ],
              }),
              radio({
                conditional: {
                  show: true,
                  when: 'maltider.kjopteDuVareneRettFraBonden',
                  eq: 'ja',
                },
                key: 'betalteDuMedKontanter',
                label: 'Betalte du med kontanter?',
                values: [
                  { label: 'Ja', value: 'ja' },
                  { label: 'Nei', value: 'nei' },
                ],
              }),
              alert({
                conditional: {
                  show: true,
                  when: 'maltider.ingredienser',
                  eq: 'melk',
                },
                content: '<p>Husk å legge med kvittering på utgiftene til melk</p>',
                key: 'alertstripe',
                textDisplay: 'form',
              }),
              number({
                conditional: {
                  show: true,
                  when: 'maltider.ingredienser',
                  eq: 'avokado',
                },
                key: 'hvaVarPrisenPerAvokado',
                label: 'Hva var prisen per avokado?',
              }),
            ],
          }),
        ],
      }),
      panel({
        key: 'dinSituasjon',
        title: 'Din situasjon',
        components: [
          dataGrid({
            addAnother: 'Legg til barn',
            key: 'dineBarn',
            label: 'Dine barn',
            components: [
              formGroup({
                key: 'personopplysninger',
                label: 'Skjemagruppe',
                legend: 'Personopplysninger',
                components: [
                  textField({
                    key: 'fornavn1',
                    label: 'Fornavn',
                  }),
                  textField({
                    key: 'etternavn',
                    label: 'Etternavn',
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      panel({
        key: 'kjaeledyr',
        title: 'Kjæledyr',
        components: [
          dataGrid({
            key: 'dineKjaeledyr',
            label: 'Dine kjæledyr',
            components: [
              textField({
                key: 'navn',
                label: 'Navn',
              }),
              number({
                key: 'alder',
                label: 'Alder',
              }),
            ],
          }),
        ],
      }),
    ],
    introPage: formIntroPageWithoutSelfDeclaration(),
    properties: formProperties({ formNumber: 'datagridfieldsets', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const dataGridFieldsetsTranslations = () => getMockTranslationsFromForm(dataGridFieldsetsForm());

export {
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
};
