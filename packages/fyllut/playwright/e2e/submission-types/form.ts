import {
  attachment,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  identity,
  panel,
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
  innsendingForklaring?: string;
  downloadPdfButtonText?: string;
}

const createSubmissionTypeForm = ({
  downloadPdfButtonText,
  formNumber,
  includeAttachmentLink = false,
  includeAttachmentPanel = true,
  innsendingForklaring,
  path,
  submissionTypes,
  title,
}: SubmissionTypeFormOptions) => {
  const isDigitalOnly = submissionTypes.length === 1 && submissionTypes[0] === 'DIGITAL';
  const properties = {
    ...formProperties({ formNumber, submissionTypes }),
    ...(innsendingForklaring ? { innsendingForklaring } : undefined),
    ...(downloadPdfButtonText ? { downloadPdfButtonText } : undefined),
  };

  return form({
    title,
    formNumber,
    path,
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          ...(isDigitalOnly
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
          textField({ label: 'Tekstfelt', validate: { required: true } }),
        ],
      }),
      ...(includeAttachmentPanel
        ? [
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
                          ettersender: {
                            enabled: true,
                            showDeadline: true,
                            additionalDocumentation: { enabled: false },
                          },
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
            }),
          ]
        : []),
    ],
    properties,
    introPage: formIntroPageWithoutSelfDeclaration(),
  });
};

const customDownloadButtonTextForm = () =>
  createSubmissionTypeForm({
    title: 'Custom download button text form',
    formNumber: 'SUBMISSION-TYPES-CUSTOM-DOWNLOAD',
    path: 'submissiontypescustomdownload',
    submissionTypes: ['PAPER'],
    includeAttachmentPanel: false,
    downloadPdfButtonText: 'Last ned fullmaktsskjema',
  });

const subTypesPaperForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper form',
    formNumber: 'SUBMISSION-TYPES-PAPER',
    path: 'submissiontypespaper',
    submissionTypes: ['PAPER'],
    includeAttachmentLink: true,
    innsendingForklaring: 'Her er litt forklaring',
  });

const subTypesDigitalForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types digital form',
    formNumber: 'SUBMISSION-TYPES-DIGITAL',
    path: 'submissiontypesdigital',
    submissionTypes: ['DIGITAL'],
  });

const subTypesDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types digital no login form',
    formNumber: 'SUBMISSION-TYPES-DIGITAL-NO-LOGIN',
    path: 'submissiontypesdigitalnologin',
    submissionTypes: ['DIGITAL_NO_LOGIN'],
  });

const subTypesPaperDigitalForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper and digital form',
    formNumber: 'SUBMISSION-TYPES-PAPER-DIGITAL',
    path: 'submissiontypespaperdigital',
    submissionTypes: ['PAPER', 'DIGITAL'],
  });

const subTypesPaperNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper and digital no login form',
    formNumber: 'SUBMISSION-TYPES-PAPER-NOLOGIN',
    path: 'submissiontypespapernologin',
    submissionTypes: ['PAPER', 'DIGITAL_NO_LOGIN'],
  });

const subTypesDigitalDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types digital and digital no login form',
    formNumber: 'SUBMISSION-TYPES-DIGITAL-DIGITAL-NOLOGIN',
    path: 'submissiontypesdigitaldigitalnologin',
    submissionTypes: ['DIGITAL', 'DIGITAL_NO_LOGIN'],
  });

const subTypesPaperDigitalNoLoginForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types paper digital and digital no login form',
    formNumber: 'SUBMISSION-TYPES-PAPER-DIGITAL-NOLOGIN',
    path: 'submissiontypespaperdigitalnologin',
    submissionTypes: ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'],
  });

const subTypesNoneForm = () =>
  createSubmissionTypeForm({
    title: 'Submission types none form',
    formNumber: 'SUBMISSION-TYPES-NONE',
    path: 'submissiontypesnone',
    submissionTypes: [],
    includeAttachmentLink: true,
    innsendingForklaring: 'Her er litt forklaring',
  });

const subTypesPaperNoCoverPageStaticPdfForm = () =>
  form({
    title: 'Submission Type: Static PDF and Paper No Cover Page',
    formNumber: 'submissiontypespapernocoverpagestaticpdf',
    path: 'submissiontypespapernocoverpagestaticpdf',
    components: [
      panel({
        title: 'Dine opplysninger',
        components: [
          textField({ label: 'Tekstfelt' }),
          attachment({ key: 'vedlegg1', label: 'Vedlegg 1', description: 'Beskrivelse 1' }),
        ],
      }),
    ],
    properties: formProperties({
      formNumber: 'submissiontypespapernocoverpagestaticpdf',
      submissionTypes: ['STATIC_PDF', 'PAPER_NO_COVER_PAGE'],
    }),
  });

const withTranslations = (builtForm: ReturnType<typeof form>) => ({
  form: builtForm,
  translations: getMockTranslationsFromForm(builtForm),
});

export {
  customDownloadButtonTextForm,
  subTypesDigitalDigitalNoLoginForm,
  subTypesDigitalForm,
  subTypesDigitalNoLoginForm,
  subTypesNoneForm,
  subTypesPaperDigitalForm,
  subTypesPaperDigitalNoLoginForm,
  subTypesPaperForm,
  subTypesPaperNoCoverPageStaticPdfForm,
  subTypesPaperNoLoginForm,
  withTranslations,
};
