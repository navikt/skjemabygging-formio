import {
  alert,
  attachment,
  container,
  datePicker,
  firstName,
  form,
  formGroup,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  identity,
  monthPicker,
  nationalIdentityNumber,
  navSelect,
  panel,
  radio,
  surname,
  textField,
  yourInformation,
} from '@mocks/builders/form';

type SubmissionType = 'PAPER' | 'DIGITAL' | 'DIGITAL_NO_LOGIN' | 'STATIC_PDF' | 'PAPER_NO_COVER_PAGE';

interface SubmissionTypeFormOptions {
  formNumber: string;
  path: string;
  title: string;
  submissionTypes: SubmissionType[];
  includeAttachmentPanel?: boolean;
  includeAttachmentLink?: boolean;
  includeSelfDeclaration?: boolean;
  includeYourInformation?: boolean;
  innsendingForklaring?: string;
}

const createAttachmentPanel = (includeAttachmentLink: boolean) =>
  panel({
    title: 'Vedlegg',
    isAttachmentPanel: true,
    components: [
      ...(includeAttachmentLink
        ? [
            attachment({
              label: 'Nav skjema test',
              key: 'navSkjemaTest',
              validate: { required: true },
              properties: {
                vedleggskode: 'K1',
                vedleggskjema: 'nav100754',
                vedleggstittel: 'Kursbevis',
              },
              attachmentValues: {
                leggerVedNaa: { enabled: true, additionalDocumentation: {} },
                ettersender: { enabled: true, showDeadline: true, additionalDocumentation: { enabled: false } },
              },
            }),
          ]
        : []),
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
  });

const createSubmissionTypeForm = ({
  formNumber,
  includeAttachmentLink = false,
  includeAttachmentPanel = true,
  includeSelfDeclaration = true,
  includeYourInformation = false,
  innsendingForklaring,
  path,
  submissionTypes,
  title,
}: SubmissionTypeFormOptions) =>
  form({
    title,
    formNumber,
    path,
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          ...(submissionTypes.length === 1 && submissionTypes[0] === 'DIGITAL'
            ? [
                yourInformation({
                  key: 'dineOpplysninger',
                  hidden: true,
                  clearOnHide: false,
                  components: [
                    identity({
                      prefill: true,
                      hidden: true,
                      clearOnHide: false,
                      validate: { required: false },
                    }),
                  ],
                }),
              ]
            : []),
          ...(includeYourInformation ? [yourInformation({ key: 'dineOpplysninger', components: [identity()] })] : []),
          textField({ label: 'Tekstfelt', validate: { required: true } }),
        ],
      }),
      ...(includeAttachmentPanel ? [createAttachmentPanel(includeAttachmentLink)] : []),
    ],
    properties: {
      ...formProperties({ formNumber, submissionTypes }),
      ...(innsendingForklaring ? { innsendingForklaring } : undefined),
    },
    ...(includeSelfDeclaration ? {} : { introPage: formIntroPageWithoutSelfDeclaration() }),
  });

const formNavigationPaperForm = () =>
  createSubmissionTypeForm({
    title: 'Form navigation paper form',
    formNumber: 'FORM-NAV-PAPER',
    path: 'formnavigationpaper',
    submissionTypes: ['PAPER'],
    includeAttachmentLink: true,
    includeSelfDeclaration: false,
    innsendingForklaring: 'Her er litt forklaring',
  });

const formNavigationDigitalForm = () =>
  createSubmissionTypeForm({
    title: 'Form navigation digital form',
    formNumber: 'FORM-NAV-DIGITAL',
    path: 'formnavigationdigital',
    submissionTypes: ['DIGITAL'],
    includeSelfDeclaration: false,
  });

const formNavigationDigitalNoAttachmentsForm = () =>
  createSubmissionTypeForm({
    title: 'Form navigation digital no attachments form',
    formNumber: 'FORM-NAV-DIGITAL-NO-ATTACHMENTS',
    path: 'formnavigationdigitalnoattachments',
    submissionTypes: ['DIGITAL'],
    includeAttachmentPanel: false,
    includeSelfDeclaration: false,
  });

const formNavigationDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Form navigation digital no login form',
    formNumber: 'FORM-NAV-DIGITAL-NO-LOGIN',
    path: 'formnavigationdigitalnologin',
    submissionTypes: ['DIGITAL_NO_LOGIN'],
    includeSelfDeclaration: false,
    includeYourInformation: true,
  });

const formNavigationNoneForm = () =>
  createSubmissionTypeForm({
    title: 'Submission Type: None',
    formNumber: 'stnone',
    path: 'formnavigationnone',
    submissionTypes: [],
    includeSelfDeclaration: false,
    includeAttachmentLink: true,
    innsendingForklaring: 'Her er litt forklaring',
  });

const formNavigationAttachmentsForm = () => {
  const defaultProps = { validate: { required: true } };
  return form({
    title: 'Form with attachments',
    formNumber: 'Attach 001',
    path: 'formnavigationattachments',
    properties: {
      ...formProperties({ formNumber: 'Attach 001' }),
      grantUserDigitalAccess: true,
    },
    components: [
      panel({
        title: 'Dine opplysninger',
        key: 'personopplysninger',
        components: [yourInformation()],
      }),
      panel({
        title: 'Diverse',
        components: [
          radio({
            label: 'Radiopanel 1',
            key: 'radiopanel1',
            values: [
              { label: 'Radiovalg 1', value: 'radiovalg1' },
              { label: 'Radiovalg 2', value: 'radiovalg2' },
              { label: 'Radiovalg 3', value: 'radiovalg3' },
              { label: 'Radiovalg 4', value: 'radiovalg4' },
            ],
          }),
        ],
      }),
      panel({
        title: 'Vedlegg',
        components: [
          alert({
            content: '<p>Kontroller at vedleggene er riktige før du fortsetter.</p>',
            alerttype: 'info',
            textDisplay: 'form',
          }),
          textField({
            key: 'attachmentComment',
            label: 'Kommentar til vedlegg',
            validate: { required: false },
          }),
          attachment({
            ...defaultProps,
            label: 'Vedlegg 1',
            properties: { vedleggskode: 'V1', vedleggstittel: 'Vedleggstittel 1' },
          }),
          attachment({
            ...defaultProps,
            label: 'Vedlegg 2',
            properties: { vedleggskode: 'V2', vedleggstittel: 'Vedleggstittel 2' },
            customConditional: "show = data.radiopanel1 === 'radiovalg1' || data.radiopanel1 === 'radiovalg2';",
          }),
          attachment({
            key: 'vedleggUploadOnly',
            label: 'Vedlegg upload-only',
            validate: { required: false },
            properties: { vedleggskode: 'V9', vedleggstittel: 'Vedlegg upload-only' },
            customConditional: "show = data.radiopanel1 === 'radiovalg1' || data.radiopanel1 === 'radiovalg2';",
            attachmentValues: {
              nav: { enabled: false, additionalDocumentation: {} },
              andre: { enabled: false, additionalDocumentation: {} },
              harIkke: { enabled: false, additionalDocumentation: {} },
              ettersender: { enabled: false, showDeadline: false, additionalDocumentation: { enabled: false } },
              leggerVedNaa: { enabled: true, additionalDocumentation: {} },
              levertTidligere: { enabled: false, additionalDocumentation: { enabled: false } },
            },
          }),
          attachment({
            ...defaultProps,
            label: 'Vedlegg 3',
            properties: { vedleggskode: 'V3', vedleggstittel: 'Vedleggstittel 3' },
            conditional: { show: true, when: 'radiopanel1', eq: 'radiovalg4' },
          }),
          attachment({ ...defaultProps, attachmentType: 'other' }),
        ],
      }),
    ],
  });
};

const createPaperNoCoverPageVariant = (path: string, title: string, submissionTypes: SubmissionType[]) =>
  form({
    title,
    formNumber: path,
    path,
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [textField({ label: 'Tekstfelt' })],
      }),
      panel({
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            label: 'Vedlegg 1',
            properties: { vedleggskode: 'V1', vedleggstittel: 'Vedleggstittel 1' },
            validate: { required: true },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: path, submissionTypes }),
  });

const formNavigationPaperNoCoverPageForm = () =>
  createPaperNoCoverPageVariant('formnavigationpapernocoverpage', 'Submission Type: Paper No Cover Page', [
    'PAPER_NO_COVER_PAGE',
  ]);

const formNavigationPaperNoCoverPagePaperForm = () =>
  createPaperNoCoverPageVariant(
    'formnavigationpapernocoverpagepaper',
    'Submission Type: Paper and Paper No Cover Page',
    ['PAPER', 'PAPER_NO_COVER_PAGE'],
  );

const formNavigationPaperNoCoverPageDigitalForm = () =>
  createPaperNoCoverPageVariant(
    'formnavigationpapernocoverpagedigital',
    'Submission Type: Digital and Paper No Cover Page',
    ['DIGITAL', 'PAPER_NO_COVER_PAGE'],
  );

const formNavigationCypress101Form = () => {
  const identityChoiceKey = 'harDuNorskFodselsnummerEllerDNummer';
  return form({
    title: 'Skjema for Cypress-testing',
    formNumber: 'CYPRESS-101',
    path: 'formnavigationcypress101',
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
            validate: { custom: 'valid = instance.validateDatePickerV2(input, data, component, row);' },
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
                validate: { custom: 'valid = instance.validateDatePickerV2(input, data, component, row);' },
              }),
            ],
          }),
          monthPicker({ key: 'velgMaaned', label: 'Velg måned' }),
        ],
      }),
      panel({
        title: 'Vedlegg',
        key: 'vedlegg',
        isAttachmentPanel: true,
        components: [attachment({ key: 'annenDokumentasjon', attachmentType: 'other', validate: { required: true } })],
      }),
    ],
    properties: formProperties({ formNumber: 'CYPRESS-101', submissionTypes: ['PAPER', 'DIGITAL'] }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });
};

const translationsFor = (formDef: ReturnType<typeof form>) => getMockTranslationsFromForm(formDef);

export {
  formNavigationAttachmentsForm,
  formNavigationCypress101Form,
  formNavigationDigitalForm,
  formNavigationDigitalNoAttachmentsForm,
  formNavigationDigitalNoLoginForm,
  formNavigationNoneForm,
  formNavigationPaperForm,
  formNavigationPaperNoCoverPageDigitalForm,
  formNavigationPaperNoCoverPageForm,
  formNavigationPaperNoCoverPagePaperForm,
  translationsFor,
};
