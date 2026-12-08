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

const translationsFor = (formDef: ReturnType<typeof form>) => getMockTranslationsFromForm(formDef);

export { createPaperNoCoverPageVariant, createSubmissionTypeForm, translationsFor };
