import {
  attachment,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  panel,
  radio,
  textField,
  yourInformation,
} from '@mocks/builders/form';

const umamiNologinForm = () =>
  form({
    title: 'Uinnlogget søknad',
    formNumber: 'TST 19-81.07',
    path: 'umaminologin',
    components: [
      panel({
        title: 'Veiledning',
        key: 'veiledning',
        components: [htmlElement({ key: 'veiledningstekst', content: 'Her kan du søke om støtte til utgiftene.' })],
      }),
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation()],
      }),
      panel({
        title: 'Utdanning',
        key: 'utdanning',
        components: [
          radio({
            key: 'hoyesteFullforteUtdanning',
            label: 'Høyeste fullførte utdanning',
            validate: { required: true },
            values: [
              { label: 'Grunnskole', value: 'grunnskole' },
              { label: 'Videregående', value: 'videregaende' },
              { label: 'Universitet eller høgskole', value: 'universitetEllerHogskole' },
              { label: 'Annet', value: 'annet' },
            ],
          }),
        ],
      }),
      panel({
        title: 'Vedlegg',
        key: 'vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            id: 'eyobqqf',
            navId: 'eyobqqf',
            key: 'vedleggMedMasseGreier',
            label: 'Vedlegg med masse greier',
            description: 'Beskrivelse til vedlegget',
            validate: { required: true },
            properties: { vedleggskode: 'V2', vedleggstittel: 'Vanlig vedlegg' },
            attachmentValues: {
              leggerVedNaa: {
                enabled: true,
                additionalDocumentation: { enabled: true, label: 'Tilleggsinfo', description: 'Beskrivelse' },
              },
              ettersender: {
                enabled: true,
                showDeadline: true,
                additionalDocumentation: { enabled: true, label: 'Tilleggsinfo 2', description: 'Beskrivelse 2' },
              },
              levertTidligere: {
                enabled: true,
                additionalDocumentation: { enabled: false },
              },
            },
          }),
          attachment({
            id: 'ebb1qzd',
            navId: 'e3xh1d',
            key: 'bekreftelsePaUtdanning',
            label: 'Bekreftelse på utdanning',
            validate: { required: true },
            conditional: { show: true, when: 'hoyesteFullforteUtdanning', eq: 'annet' },
            properties: { vedleggskode: 'U1', vedleggstittel: 'Bekreftelse på utdanning' },
            attachmentValues: {
              leggerVedNaa: { enabled: true, additionalDocumentation: { enabled: false } },
              ettersender: { enabled: true, showDeadline: false, additionalDocumentation: { enabled: false } },
              levertTidligere: { enabled: true, additionalDocumentation: { enabled: false } },
            },
          }),
          attachment({
            id: 'evfo5qs',
            navId: 'en5h1c',
            key: 'annenDokumentasjon',
            attachmentType: 'other',
            label: 'Annen dokumentasjon',
            description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
            validate: { required: true },
          }),
        ],
      }),
    ],
    properties: {
      ...formProperties({
        formNumber: 'TST 19-81.07',
        submissionTypes: ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'],
        subsequentSubmissionTypes: ['PAPER', 'DIGITAL'],
        mellomlagringDurationDays: '28',
        signatures: { values: [{ label: '' }] },
      }),
      ettersendelsesfrist: '14',
    },
  });

const umamiNoneForm = () =>
  form({
    title: 'Umami none submission form',
    formNumber: 'UMAMI-NONE',
    path: 'umaminone',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt', validate: { required: true } })],
      }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            label: 'Nav skjema test',
            key: 'navSkjemaTest',
            validate: { required: true },
            properties: { vedleggskode: 'K1', vedleggskjema: 'nav100754', vedleggstittel: 'Kursbevis' },
            attachmentValues: {
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              ettersender: { enabled: true, showDeadline: true, additionalDocumentation: { enabled: false } },
            },
          }),
          attachment({
            attachmentType: 'other',
            key: 'annenDokumentasjon',
            validate: { required: true },
            attachmentValues: {
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              ettersender: { enabled: true, showDeadline: true, additionalDocumentation: { enabled: false } },
              nei: { enabled: true },
            },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'UMAMI-NONE', submissionTypes: [] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const umamiNoneTranslations = () => getMockTranslationsFromForm(umamiNoneForm());

export { umamiNologinForm, umamiNoneForm, umamiNoneTranslations };
