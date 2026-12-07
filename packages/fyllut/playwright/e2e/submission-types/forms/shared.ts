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

const withTranslations = (builtForm: ReturnType<typeof form>) => ({
  form: builtForm,
  translations: getMockTranslationsFromForm(builtForm),
});

export { createSubmissionTypeForm, withTranslations };
