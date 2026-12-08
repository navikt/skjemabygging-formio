import {
  attachment,
  checkbox,
  container,
  dataGrid,
  form,
  formGroup,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  iban,
  identity,
  monthPicker,
  nationalIdentityNumber,
  navSelect,
  number,
  panel,
  radio,
  textField,
  year,
} from '@mocks/builders/form';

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

export { conditionalRenderingMellomlagringForm, conditionalRenderingMellomlagringTranslations };
