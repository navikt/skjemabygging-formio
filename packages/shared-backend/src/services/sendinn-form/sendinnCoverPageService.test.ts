import {
  convertToSendinnPaperForm,
  CoverPageDownloadType,
  Form,
  Recipient,
  Submission,
  SubmissionAddress,
  SubmissionAttachment,
  SubmissionYourInformation,
} from '@navikt/skjemadigitalisering-shared-domain';
import { Registry } from 'prom-client';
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
const createService = ({
  properties = {},
  onDownload,
  registry,
}: {
  properties?: Partial<Form['properties']>;
  onDownload?: (data: CoverPageDownloadType) => Promise<string>;
  registry?: Registry;
} = {}) => {
  const form = convertToSendinnPaperForm(
    { ...source, properties: { ...source.properties, ...properties } },
    { attachmentFilter: [] },
  );
  return createSendinnCoverPageService({
    formService: {
      getForm: async () => ({
        form,
        languages: ['nb', 'en'],
        language: 'en',
        translations: { 'First document': { en: 'Translated first' } },
        attachmentFilter: [],
      }),
    },
    coverPageService: {
      downloadCoverPage: async (props) => (onDownload ? await onDownload(props.data) : 'pdf'),
    },
    recipientService: {
      getRecipient: async ({ recipientId }) => (recipientId === formRecipient.recipientId ? formRecipient : undefined),
    },
    metrics: registry ? { appName: 'sendinn', registry } : undefined,
  });
};

const download = (service: ReturnType<typeof createSendinnCoverPageService>, submission: Submission) =>
  service.downloadCoverPage(
    {
      formPath: source.path,
      revision: 1,
      language: 'en',
      attachmentFilter: [],
      submission,
    },
    'token',
  );

describe('createSendinnCoverPageService', () => {
  it('sends to the form recipient instead of a chosen Nav contact unit, as Fyllut does', async () => {
    const submission = unidentified();
    Object.assign(submission.data, { hasNavContact: 'ja', navContactUnit: '0101' });
    let data: CoverPageDownloadType | undefined;
    const service = createService({
      properties: { mottaksadresseId: formRecipient.recipientId },
      onDownload: async (captured) => {
        data = captured;
        return 'pdf';
      },
    });
    await download(service, submission);
    expect(data?.recipient).toEqual({
      name: 'Nav Pension',
      postOfficeBox: 'Postboks 6600 Etterstad',
      postalCode: '0607',
      postalName: 'Oslo',
    });
  });

  it('records paper submission metrics on successful cover page downloads', async () => {
    const registry = new Registry();
    const service = createService({ registry });

    expect(await registry.metrics()).toContain('sendinn_paper_submissions_total{source="ettersending"} 0');

    await download(service, unidentified());

    expect(await registry.metrics()).toContain('sendinn_paper_submissions_total{source="ettersending"} 1');
  });

  it('does not increment paper submission metrics when cover page download fails', async () => {
    const registry = new Registry();
    const service = createService({
      registry,
      onDownload: async () => {
        throw new Error('cover page failed');
      },
    });

    await expect(download(service, unidentified())).rejects.toThrow('cover page failed');

    expect(await registry.metrics()).toContain('sendinn_paper_submissions_total{source="ettersending"} 0');
  });
});
