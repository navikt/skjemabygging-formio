import {
  attachment,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

type SubmissionType = 'PAPER' | 'DIGITAL' | 'DIGITAL_NO_LOGIN' | 'STATIC_PDF' | 'PAPER_NO_COVER_PAGE';
type SignatureMode = 'default-empty' | 'omit';

interface PdfSignatureFormOptions {
  formNumber: string;
  path: string;
  title: string;
  submissionTypes: SubmissionType[];
  includeAttachmentLink?: boolean;
  innsendingForklaring?: string;
  signatureMode: SignatureMode;
}

const createProperties = ({
  formNumber,
  innsendingForklaring,
  signatureMode,
  submissionTypes,
}: Pick<PdfSignatureFormOptions, 'formNumber' | 'innsendingForklaring' | 'signatureMode' | 'submissionTypes'>) => {
  const properties = formProperties({
    formNumber,
    submissionTypes,
    ...(signatureMode === 'default-empty' ? { signatures: { values: [{ label: '' }] } } : undefined),
  });

  if (signatureMode === 'omit') {
    const { signatures: _signatures, ...propertiesWithoutSignatures } = properties;
    return {
      ...propertiesWithoutSignatures,
      ...(innsendingForklaring ? { innsendingForklaring } : undefined),
    };
  }

  return {
    ...properties,
    signatures: [{ key: 'e037eeae-cf54-4ece-94df-b9bc963396f1', label: '', description: '' }],
    ...(innsendingForklaring ? { innsendingForklaring } : undefined),
  };
};

const createPdfSignatureForm = ({
  formNumber,
  includeAttachmentLink = false,
  innsendingForklaring,
  path,
  signatureMode,
  submissionTypes,
  title,
}: PdfSignatureFormOptions) =>
  form({
    title,
    formNumber,
    path,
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
      }),
    ],
    properties: createProperties({ formNumber, innsendingForklaring, signatureMode, submissionTypes }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const createPdfSignatureTranslations = (options: PdfSignatureFormOptions) =>
  getMockTranslationsFromForm(createPdfSignatureForm(options));

export { createPdfSignatureForm, createPdfSignatureTranslations };
