import {
  address,
  addressValidity,
  alert,
  attachment,
  checkbox,
  container,
  dataGrid,
  firstName,
  form,
  formGroup,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  iban,
  identity,
  monthPicker,
  nationalIdentityNumber,
  navSelect,
  number,
  panel,
  radio,
  surname,
  textField,
  year,
} from '@mocks/builders/form';

const conditionalRenderingChristmasForm = () =>
  form({
    title: 'Julemat',
    formNumber: 'test-magnus-007',
    path: 'conditionalrenderingchristmas',
    components: [
      panel({
        title: 'Julemeny',
        key: 'veiledning',
        components: [
          radio({
            key: 'radiopanel1',
            label: 'Julemiddag',
            validate: { required: true },
            values: [
              { label: 'Pinnekjøtt', value: 'pinnekjott' },
              { label: 'Lutefisk', value: 'lutefisk' },
            ],
          }),
        ],
      }),
      panel({
        title: 'Pinnekjøtt',
        key: 'pinnekjott',
        conditional: { show: true, when: 'radiopanel1', eq: 'pinnekjott' },
        components: [checkbox({ key: 'rotmos', label: 'Rotmos' })],
      }),
      panel({
        title: 'Lutefisk',
        key: 'lutefisk',
        conditional: { show: true, when: 'radiopanel1', eq: 'lutefisk' },
        components: [checkbox({ key: 'erterstuing', label: 'Erterstuing' })],
      }),
      panel({
        title: 'Marsipangris',
        key: 'marsipangris',
        components: [checkbox({ key: 'sjokoladetrekk', label: 'Sjokoladetrekk' })],
      }),
    ],
    properties: formProperties({
      formNumber: 'test-magnus-007',
      submissionTypes: ['PAPER'],
    }),
  });

const conditionalRenderingChristmasTranslations = () => ({
  _id: '124',
  data: {
    scope: 'local',
    form: 'conditionalrenderingchristmas',
    language: 'en',
    i18n: {
      Pinnekjøtt: 'Lamb ribs',
      Lutefisk: 'Lye fish',
      Julemat: 'Christmas food',
      Julemiddag: 'Christmas dinner',
      Julemeny: 'Christmas meny',
      Marsipangris: 'Marzipan pig',
      Rotmos: 'Root stew',
      Erterstuing: 'Pea stew',
      Sjokoladetrekk: 'Chocolate coating',
    },
  },
});

const conditionalRenderingMellomlagringForm = () => {
  const showWhenToggleIsYes = { when: 'visSkjulteKomponenter', eq: 'ja', show: true };

  return form({
    title: 'Test mellomlagring',
    formNumber: 'conditionalrenderingmellomlagring',
    path: 'conditionalrenderingmellomlagring',
    components: [
      panel({
        title: 'Valgfrie opplysninger',
        key: 'valgfrieOpplysninger',
        components: [
          container({
            label: 'Dine opplysninger',
            key: 'dineOpplysninger',
            yourInformation: true,
            components: [identity({ prefill: true, id: 'eokkp96', navId: 'eokkp96' })],
          }),
          formGroup({
            label: 'Frokost',
            key: 'navSkjemagruppe',
            components: [
              formGroup({
                label: 'Drikke',
                key: 'navSkjemagruppe1',
                components: [
                  textField({
                    key: 'hvaDrakkDuTilFrokost',
                    label: 'Hva drakk du til frokost',
                    id: 'ed9035o',
                    navId: 'ebz5qji',
                    validate: { required: false },
                  }),
                ],
              }),
              textField({
                key: 'hvaSyntesDuOmFrokosten',
                label: 'Hva syntes du om frokosten?',
                id: 'e1frukost',
                navId: 'e1frukost',
                validate: { required: true },
                customConditional: 'show = !!data.hvaDrakkDuTilFrokost',
              }),
            ],
          }),
          radio({
            key: 'visSkjulteKomponenter',
            label: 'Vis skjulte komponenter',
            id: 'ebi4fua',
            navId: 'eg5fcls',
            validate: { required: false, onlyAvailableItems: false },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          monthPicker({
            key: 'narSluttetDuAArbeideManedOgAr',
            label: 'Velg en måned',
            id: 'ekmpe5',
            navId: 'ekmpe5',
            validate: { required: true, minYear: 1992, maxYear: 1999 },
            conditional: showWhenToggleIsYes,
          }),
          number({
            key: 'tall',
            label: 'Tall',
            id: 'etall',
            navId: 'etall',
            validate: { required: true },
            conditional: showWhenToggleIsYes,
          }),
          year({
            key: 'arstall',
            label: 'Årstall',
            id: 'earstall',
            navId: 'earstall',
            validate: { required: true, minYear: 1900, maxYear: 2100 },
            conditional: showWhenToggleIsYes,
          }),
          iban({
            key: 'iban',
            label: 'IBAN',
            id: 'eiban',
            navId: 'eiban',
            validate: { required: true },
            conditional: showWhenToggleIsYes,
          }),
          nationalIdentityNumber({
            key: 'fodselsnummerDNummer',
            label: 'Fødselsnummer eller d-nummer',
            id: 'eybne8c',
            navId: 'euaw13c',
            validate: { required: true },
            conditional: showWhenToggleIsYes,
          }),
        ],
      }),
      panel({
        title: 'Gave',
        key: 'gave',
        components: [
          radio({
            key: 'onskerDuAFaGavenInnpakket',
            label: 'Ønsker du å få gaven innpakket',
            id: 'egave',
            navId: 'egave',
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          radio({
            key: 'farge',
            label: 'Farge',
            id: 'efarge',
            navId: 'efarge',
            validate: { required: true },
            conditional: { when: 'onskerDuAFaGavenInnpakket', eq: 'ja', show: true },
            values: [
              { label: 'Rød', value: 'rod' },
              { label: 'Grønn', value: 'gronn' },
            ],
          }),
          textField({
            key: 'tekstPaKortet',
            label: 'Tekst på kortet',
            id: 'ekorttekst',
            navId: 'ekorttekst',
            validate: { required: true },
            conditional: { when: 'onskerDuAFaGavenInnpakket', eq: 'ja', show: true },
          }),
        ],
      }),
      panel({
        title: 'Levering',
        key: 'levering',
        components: [
          navSelect({
            key: 'hvordanOnskerDuAMottaPakken',
            label: 'Hvordan ønsker du å motta pakken?',
            id: 'e3vwglb',
            navId: 'edqy1v',
            validate: { required: true, onlyAvailableItems: false },
            values: [
              { label: 'På døra', value: 'paDora' },
              { label: 'Post i butikk', value: 'postIButikk' },
              { label: 'Hente selv', value: 'henteSelv' },
            ],
          }),
          dataGrid({
            key: 'datagrid',
            label: 'Ønskeliste',
            id: 'euimv9',
            navId: 'e5z29dy',
            components: [textField({ key: 'tekstfelt', label: 'Gaveønske', validate: { required: false } })],
          }),
        ],
      }),
      panel({
        title: 'Velg post i butikk',
        key: 'velgPostIButikk',
        customConditional: 'show = data.hvordanOnskerDuAMottaPakken.value === "postIButikk";',
        components: [
          textField({
            key: 'navnPaButikkHvorDuOnskerAHentePakken',
            label: 'Navn på butikk hvor du ønsker å hente pakken',
            id: 'eqwvpk9',
            navId: 'eivvqzwk',
          }),
        ],
      }),
      panel({
        title: 'Ekstra',
        key: 'ekstra',
        components: [
          textField({
            key: 'hemmeligKode',
            label: 'Hemmelig kode',
            id: 'ehemmeligkode',
            navId: 'ehemmeligkode',
            validate: { required: false },
          }),
          checkbox({
            key: 'kryssAvHvisDuOnskerDagligReklamePaEPost',
            label: 'Kryss av hvis du ønsker daglig reklame på e-post',
            id: 'ereklame',
            navId: 'ereklame',
            validate: { required: false },
          }),
        ],
      }),
      panel({
        title: 'Vedlegg',
        key: 'vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            key: 'annenDokumentasjon',
            label: 'Annen dokumentasjon',
            id: 'em26fir',
            navId: 'em26fir',
            attachmentType: 'other',
            validate: { required: true },
            description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
            attachmentValues: [
              { value: 'nei', label: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved.' },
              { value: 'leggerVedNaa', label: 'Ja, jeg legger det ved denne søknaden.' },
              { value: 'ettersender', label: 'Jeg ettersender dokumentasjonen senere.' },
            ],
            properties: { vedleggstittel: 'Annet', vedleggskode: 'N6' },
          }),
        ],
      }),
    ],
    properties: {
      ...formProperties({
        formNumber: 'conditionalrenderingmellomlagring',
        subjectOfSubmission: 'BAR',
        submissionTypes: ['PAPER', 'DIGITAL'],
        subsequentSubmissionTypes: ['PAPER', 'DIGITAL'],
        signatures: { values: [{ label: '', description: '' }] },
      }),
      isTestForm: true,
    },
    introPage: formIntroPageWithoutSelfDeclaration(),
  });
};

const conditionalRenderingMellomlagringTranslations = () =>
  getMockTranslationsFromForm(conditionalRenderingMellomlagringForm());

const conditionalRenderingHiddenForm = () =>
  form({
    title: 'Hidden test',
    formNumber: 'conditionalrenderinghidden',
    path: 'conditionalrenderinghidden',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [
          checkbox({
            key: 'conditional1',
            label: 'Show components',
            validate: { required: false },
          }),
          htmlElement({
            conditional: { show: true, when: 'conditional1', eq: 'true' },
            content: '<p>This text should only be visible in form</p>',
            key: 'htmlelement1',
            textDisplay: 'form',
          }),
          alert({
            conditional: { show: true, when: 'conditional1', eq: 'true' },
            content: '<p>This alert should only be visible in form</p>',
            key: 'alertstripe',
            textDisplay: 'form',
          }),
          htmlElement({
            conditional: { show: true, when: 'conditional1', eq: 'true' },
            content: '<p>This text should only be visible in PDF</p>',
            hidden: true,
            key: 'htmlelement',
            textDisplay: 'pdf',
          }),
          alert({
            conditional: { show: true, when: 'conditional1', eq: 'true' },
            content: '<p>This alert should only be visible in PDF</p>',
            hidden: true,
            key: 'alertstripe1',
            textDisplay: 'pdf',
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'conditionalrenderinghidden', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const conditionalRenderingHiddenTranslations = () => getMockTranslationsFromForm(conditionalRenderingHiddenForm());

const conditionalRenderingDatagridForm = () =>
  form({
    title: 'Container i datagrid',
    formNumber: 'TST 19-81.06',
    path: 'conditionalrenderingdatagrid',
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
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          container({
            hideLabel: true,
            key: 'dineOpplysninger',
            label: 'Dine opplysninger',
            components: [
              firstName({
                key: 'fornavn',
                label: 'Fornavn',
                prefill: true,
                prefillKey: 'sokerFornavn',
                protectedApiKey: true,
              }),
              surname({
                key: 'etternavn',
                label: 'Etternavn',
                prefill: true,
                prefillKey: 'sokerEtternavn',
                protectedApiKey: true,
              }),
              identity({
                key: 'identitet',
                label: 'Identitet',
                prefill: true,
              }),
              address({
                customConditional:
                  'show = row.identitet.harDuFodselsnummer === "nei" || (row.identitet.identitetsnummer && !row.identitet.harDuFodselsnummer)',
                key: 'adresse',
                label: 'Adresse',
                prefill: true,
                prefillKey: 'sokerAdresser',
                protectedApiKey: true,
              }),
              addressValidity({
                customConditional:
                  'show = row.adresse.borDuINorge === "nei" || (row.adresse.borDuINorge === "ja" && row.adresse.vegadresseEllerPostboksadresse)',
                key: 'adresseVarighet',
                label: 'Adresse varighet',
                protectedApiKey: true,
              }),
              alert({
                content:
                  '<p>Nav sender svar på søknad og annen kommunikasjon til din folkeregistrerte adresse. Du kan <a href="https://www.skatteetaten.no/person/folkeregister/flytte/endre-postadresse/" target="_blank" rel="noopener noreferrer">sjekke og endre din folkeregistrerte adresse på Skatteetatens nettsider (åpnes i ny fane)</a>.</p>',
                customConditional: 'show = row.identitet.harDuFodselsnummer === "ja"',
                key: 'alertstripe',
              }),
              alert({
                content:
                  '<p>Adressen er hentet fra Folkeregisteret. Du kan <a href="https://www.skatteetaten.no/person/folkeregister/flytte/endre-postadresse/" target="_blank" rel="noopener noreferrer"> endre adressen på Skatteetatens nettsider (åpnes i ny fane)</a>.</p>',
                customConditional: 'show = row.identitet.identitetsnummer && !row.identitet.harDuFodselsnummer',
                key: 'alertstripePrefill',
              }),
            ],
          }),
        ],
      }),
      panel({
        key: 'informasjon',
        title: 'Informasjon',
        components: [
          dataGrid({
            key: 'kjaeledyr',
            label: 'Kjæledyr',
            components: [
              textField({ key: 'navn', label: 'Navn' }),
              container({
                hideLabel: true,
                key: 'egenskaper',
                label: 'Egenskaper',
                components: [
                  textField({ key: 'alder', label: 'Alder' }),
                  textField({
                    conditional: { show: true, when: 'kjaeledyr.egenskaper.alder', eq: '5' },
                    key: 'oppgiForsikringsselskapNarAlderEr5Ar',
                    label: 'Oppgi forsikringsselskap når alder er 5 år',
                  }),
                  radio({
                    conditional: { show: false, when: '', eq: '' },
                    customConditional: 'show = row.alder ? parseInt(row.alder) >= 10 : false;',
                    key: 'brukerDyretMedisiner',
                    label: 'Bruker dyret medisiner?',
                    values: [
                      { label: 'Ja', value: 'ja' },
                      { label: 'Nei', value: 'nei' },
                    ],
                  }),
                ],
              }),
              radio({
                conditional: { show: true, when: 'kjaeledyr.egenskaper.alder', eq: '0' },
                key: 'harDetBlittGjennomfortOyelysing',
                label: 'Har det blitt gjennomført øyelysing?',
                values: [
                  { label: 'Ja', value: 'ja' },
                  { label: 'Nei', value: 'nei' },
                ],
              }),
              radio({
                key: 'visTilleggsinfo',
                label: 'Vis tilleggsinfo?',
                values: [
                  { label: 'Ja', value: 'ja' },
                  { label: 'Nei', value: 'nei' },
                ],
              }),
              textField({
                conditional: { show: true, when: 'kjaeledyr.visTilleggsinfo', eq: 'ja' },
                key: 'tilleggsinfo',
                label: 'Tilleggsinfo',
              }),
              alert({
                alerttype: 'warning',
                content: '<p>Et dyr som er eldre enn 20 år kan ikke forsikres</p>',
                customConditional: 'show = row.egenskaper.alder ? parseInt(row.egenskaper.alder) >= 20 : false;',
                key: 'alertstripeForHoyAlder',
                textDisplay: 'form',
              }),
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
            attachmentType: 'other',
            attachmentValues: {
              nei: { enabled: true },
              leggerVedNaa: { enabled: true },
            },
            description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
            key: 'annenDokumentasjon',
            label: 'Annen dokumentasjon',
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'TST 19-81.06', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const conditionalRenderingDatagridTranslations = () => getMockTranslationsFromForm(conditionalRenderingDatagridForm());

const parentComponents = (id: string) => [
  checkbox({
    label: `Vis tekstfelt ${id}`,
    key: `checkbox${id}`,
  }),
];

const rowChildComponents = (id: string, name: string) => [
  textField({
    label: `Tekstfelt ${id} i ${name}`,
    customConditional: `show = row.checkbox${id}`,
  }),
  checkbox({
    label: `Vis tekstfelt ${id}-1 i ${name}`,
    key: `checkbox${id}${name}`,
  }),
  textField({
    label: `Tekstfelt ${id}-1 i ${name}`,
    customConditional: `show = row.checkbox${id}${name}`,
  }),
];

const conditionalRenderingRowForm = () =>
  form({
    title: 'Betinget visning med sjekk på row',
    formNumber: 'conditionalrenderingrow',
    path: 'conditionalrenderingrow',
    components: [
      panel({
        title: 'Panel 1',
        components: [
          ...parentComponents('1'),
          textField({ label: 'Tekstfelt 1', customConditional: 'show = row.checkbox1' }),
          textField({ label: 'Tekstfelt skjult når avkrysset', customConditional: 'show = !row.checkbox1' }),
        ],
      }),
      panel({
        title: 'Panel 2 med beholder',
        components: [
          ...parentComponents('2'),
          container({ label: 'Beholder', components: [...rowChildComponents('2', 'beholder')] }),
        ],
      }),
      panel({
        title: 'Panel 3 med repeterende data',
        components: [
          ...parentComponents('3'),
          dataGrid({ label: 'Repeterende', components: [...rowChildComponents('3', 'repeterende')] }),
        ],
      }),
      panel({
        title: 'Panel 4 med skjemagruppe',
        components: [
          ...parentComponents('4'),
          formGroup({ label: 'Skjemagruppe', components: [...rowChildComponents('4', 'skjemagruppe')] }),
        ],
      }),
    ],
  });

const conditionalRenderingRowTranslations = () => getMockTranslationsFromForm(conditionalRenderingRowForm());

const simpleChildComponents = (id: string, name: string) => [
  textField({
    label: `Tekstfelt ${id} i ${name}`,
    conditional: { eq: 'true', show: true, when: `checkbox${id}` },
  }),
  checkbox({
    label: `Vis tekstfelt ${id}-1 i ${name}`,
    key: `checkbox${id}${name}`,
  }),
  textField({
    label: `Tekstfelt ${id}-1 i ${name}`,
    conditional: { eq: 'true', show: true, when: `checkbox${id}${name}` },
  }),
  textField({
    label: `Tekstfelt ${id}-1 i ${name}, med nivå`,
    conditional: { eq: 'true', show: true, when: `${name}.checkbox${id}${name}` },
  }),
];

const conditionalRenderingSimpleForm = () =>
  form({
    title: 'Enkel betinget visning',
    formNumber: 'conditionalrenderingsimple',
    path: 'conditionalrenderingsimple',
    components: [
      panel({
        title: 'Panel 1',
        components: [
          ...parentComponents('1'),
          textField({
            label: 'Tekstfelt 1',
            conditional: { eq: 'true', show: true, when: 'checkbox1' },
          }),
          textField({
            label: 'Tekstfelt skjult når avkrysset',
            conditional: { eq: 'true', show: false, when: 'checkbox1' },
          }),
          textField({
            label: 'Tekstfelt vist når ikke avkrysset',
            conditional: { eq: 'false', show: true, when: 'checkbox1' },
          }),
          alert({
            key: 'alertNotChecked',
            content: '<p>Boksen er ikke avkrysset</p>',
            customConditional: 'show = data.checkbox1 === false;',
          }),
        ],
      }),
      panel({
        title: 'Panel 2 med beholder',
        components: [
          ...parentComponents('2'),
          container({ label: 'Beholder', key: 'beholder', components: [...simpleChildComponents('2', 'beholder')] }),
        ],
      }),
      panel({
        title: 'Panel 3 med repeterende data',
        components: [
          ...parentComponents('3'),
          dataGrid({
            label: 'Repeterende data',
            key: 'repeterende',
            components: [...simpleChildComponents('3', 'repeterende')],
          }),
        ],
      }),
      panel({
        title: 'Panel 4 med skjemagruppe',
        components: [
          ...parentComponents('4'),
          formGroup({
            label: 'Skjemagruppe',
            key: 'skjemagruppe',
            components: [...simpleChildComponents('4', 'skjemagruppe')],
          }),
        ],
      }),
    ],
  });

const conditionalRenderingSimpleTranslations = () => getMockTranslationsFromForm(conditionalRenderingSimpleForm());

export {
  conditionalRenderingChristmasForm,
  conditionalRenderingChristmasTranslations,
  conditionalRenderingDatagridForm,
  conditionalRenderingDatagridTranslations,
  conditionalRenderingHiddenForm,
  conditionalRenderingHiddenTranslations,
  conditionalRenderingMellomlagringForm,
  conditionalRenderingMellomlagringTranslations,
  conditionalRenderingRowForm,
  conditionalRenderingRowTranslations,
  conditionalRenderingSimpleForm,
  conditionalRenderingSimpleTranslations,
};
