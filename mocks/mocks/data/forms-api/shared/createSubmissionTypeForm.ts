import { attachment, panel, textField } from '../../../../builders/form/components';
import identity from '../../../../builders/form/components/cutomized/identity';
import yourInformation from '../../../../builders/form/components/cutomized/yourInformation';
import form from '../../../../builders/form/form/form';
import { formIntroPageWithoutSelfDeclaration } from '../../../../builders/form/form/formIntroPage';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

type SubmissionType = 'PAPER' | 'DIGITAL' | 'DIGITAL_NO_LOGIN' | 'STATIC_PDF' | 'PAPER_NO_COVER_PAGE';
type SignatureMode = 'default-empty' | 'omit' | 'none';

interface CreateSubmissionTypeFormOptions {
  formNumber: string;
  path: string;
  title: string;
  submissionTypes: SubmissionType[];
  includeAttachmentPanel?: boolean;
  includeAttachmentLink?: boolean;
  includeSelfDeclaration?: boolean;
  includeYourInformation?: boolean;
  innsendingForklaring?: string;
  ettersendelsesfrist?: number;
  signatureMode?: SignatureMode;
}

type CreateSubmissionTypePropertiesOptions = Pick<
  CreateSubmissionTypeFormOptions,
  'ettersendelsesfrist' | 'formNumber' | 'innsendingForklaring' | 'signatureMode' | 'submissionTypes'
>;

const createProperties = ({
  ettersendelsesfrist,
  formNumber,
  innsendingForklaring,
  signatureMode = 'none',
  submissionTypes,
}: CreateSubmissionTypePropertiesOptions) => {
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
      ...(ettersendelsesfrist ? { ettersendelsesfrist } : undefined),
    };
  }

  if (signatureMode === 'default-empty') {
    return {
      ...properties,
      signatures: [{ key: 'e037eeae-cf54-4ece-94df-b9bc963396f1', label: '', description: '' }],
      ...(innsendingForklaring ? { innsendingForklaring } : undefined),
      ...(ettersendelsesfrist ? { ettersendelsesfrist } : undefined),
    };
  }

  return {
    ...properties,
    ...(innsendingForklaring ? { innsendingForklaring } : undefined),
    ...(ettersendelsesfrist ? { ettersendelsesfrist } : undefined),
  };
};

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

const shouldAddDigitalIdentityPrefill = (submissionTypes: SubmissionType[]) =>
  submissionTypes.length === 1 && submissionTypes[0] === 'DIGITAL';

// Nologin submissions require a user or sender, so nologin forms that are submitted must collect identity.
const createYourInformation = () => yourInformation({ key: 'dineOpplysninger', components: [identity()] });

const createSubmissionTypeForm = ({
  formNumber,
  includeAttachmentLink = false,
  includeAttachmentPanel = true,
  includeSelfDeclaration = true,
  includeYourInformation = false,
  path,
  submissionTypes,
  title,
  ...propertiesOptions
}: CreateSubmissionTypeFormOptions) =>
  form({
    title,
    formNumber,
    path,
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          ...(shouldAddDigitalIdentityPrefill(submissionTypes)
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
          ...(includeYourInformation ? [createYourInformation()] : []),
          textField({ label: 'Tekstfelt', validate: { required: true } }),
        ],
      }),
      ...(includeAttachmentPanel ? [createAttachmentPanel(includeAttachmentLink)] : []),
    ],
    properties: createProperties({ formNumber, submissionTypes, ...propertiesOptions }),
    ...(includeSelfDeclaration ? {} : { introPage: formIntroPageWithoutSelfDeclaration() }),
  });

const createSubmissionTypeTranslations = (options: CreateSubmissionTypeFormOptions) =>
  getMockTranslationsFromForm(createSubmissionTypeForm(options));

export { createSubmissionTypeForm, createSubmissionTypeTranslations };
