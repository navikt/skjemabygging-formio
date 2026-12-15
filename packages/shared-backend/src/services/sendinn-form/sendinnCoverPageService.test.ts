import {
  convertToSendinnPaperForm,
  CoverPageDownloadType,
  Form,
  Recipient,
  Submission,
  SubmissionAddress,
  SubmissionAttachment,
  SubmissionYourInformation,
  SubsequentSubmissionMethod,
} from '@navikt/skjemadigitalisering-shared-domain';
import { createSendinnCoverPageService } from './sendinnCoverPageService';

const source: Form = {
  path: 'nav123456',
  title: 'Source application',
  skjemanummer: 'NAV 12-34.56',
  properties: {
    skjemanummer: 'NAV 12-34.56',
    tema: 'GEN',
    submissionTypes: ['DIGITAL'],
    subsequentSubmissionTypes: ['PAPER'],
  },
  components: [
    {
      type: 'container',
      key: 'originalScope',
      label: '',
      components: [
        {
          type: 'attachment',
          key: 'first',
          navId: 'first-id',
          label: 'First document',
          properties: { vedleggskode: 'N1' },
        },
      ],
    },
  ],
};

const attachment: SubmissionAttachment = {
  attachmentId: 'first-id',
  navId: 'first-id',
  type: 'default',
  value: 'leggerVedNaa',
  files: [],
};
const address = {
  borDuINorge: 'ja',
  vegadresseEllerPostboksadresse: 'vegadresse',
  adresse: 'Test road 1',
  postnummer: '0123',
  bySted: 'Oslo',
  land: { value: 'NO', label: 'Norge' },
};
type PersonSubmission = Submission & { data: { dineOpplysninger: SubmissionYourInformation } };

const unidentified = (): PersonSubmission => ({
  data: {
    userType: 'unidentified-person',
    dineOpplysninger: { fornavn: 'Test', etternavn: 'Person', adresse: structuredClone(address) as SubmissionAddress },
    hasNavContact: 'nei',
    sendinnAttachment1: { first: attachment },
  },
});
const formRecipient: Recipient = {
  recipientId: 'recipient-id',
  name: 'Nav Pension',
  poBoxAddress: 'Postboks 6600 Etterstad',
  postalCode: '0607',
  postalName: 'Oslo',
};
const assemble = async (
  submission: Submission,
  properties: Partial<Form['properties']> = {},
  submissionMethods: SubsequentSubmissionMethod[] = ['paper'],
) => {
  const form = convertToSendinnPaperForm(
    { ...source, properties: { ...source.properties, ...properties } },
    { attachmentFilter: [] },
  );
  let data: CoverPageDownloadType | undefined;
  const service = createSendinnCoverPageService({
    formService: {
      getForm: async () => ({
        form,
        languages: ['nb', 'en'],
        language: 'en',
        translations: { 'First document': { en: 'Translated first' } },
        attachmentFilter: [],
        submissionMethods,
      }),
    },
    coverPageService: {
      downloadCoverPage: async (props) => {
        data = props.data;
        return 'pdf';
      },
    },
    recipientService: {
      getRecipient: async ({ recipientId }) => (recipientId === formRecipient.recipientId ? formRecipient : undefined),
    },
  });
  await service.downloadCoverPage(
    {
      formPath: source.path,
      revision: 1,
      language: 'en',
      attachmentFilter: [],
      submission,
    },
    'token',
  );
  return data!;
};

describe('createSendinnCoverPageService', () => {
  it('sends to the form recipient instead of a chosen Nav contact unit, as Fyllut does', async () => {
    const submission = unidentified();
    Object.assign(submission.data, { hasNavContact: 'ja', navContactUnit: '0101' });
    const result = await assemble(submission, { mottaksadresseId: formRecipient.recipientId });
    expect(result.recipient).toEqual({
      name: 'Nav Pension',
      postOfficeBox: 'Postboks 6600 Etterstad',
      postalCode: '0607',
      postalName: 'Oslo',
    });
  });

  it('rejects cover page download when paper submission is unavailable', async () => {
    await expect(assemble(unidentified(), {}, ['digital'])).rejects.toMatchObject({ errorCode: 'NOT_FOUND' });
  });
});
