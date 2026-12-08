import { CoverPageDownloadType, HttpResponseError } from '@navikt/skjemadigitalisering-shared-domain';
import { createCoverPageService } from './coverPageService';

const data: CoverPageDownloadType = {
  submissionType: 'PAPER',
  languageCode: 'nb',
  form: {
    skjemanummer: 'NAV 12.34-56',
    title: 'Test form',
    properties: {
      skjemanummer: 'NAV 12.34-56',
      tema: 'AAP',
      submissionTypes: ['PAPER'],
      subsequentSubmissionTypes: [],
    },
  },
  attachments: ['Attachment'],
};

describe('createCoverPageService', () => {
  const downloadCoverPage = vi.fn();
  const service = createCoverPageService({ baseUrl: 'http://proxy', client: { downloadCoverPage } });

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('rejects a cover page value the generator does not accept as BAD_REQUEST without calling it', async () => {
    await expect(
      service.downloadCoverPage({ data: { ...data, attachments: ['Attachment <1>'] } }),
    ).rejects.toMatchObject({ errorCode: 'BAD_REQUEST', message: 'Invalid value for cover page' });
    expect(downloadCoverPage).not.toHaveBeenCalled();
  });

  it('rejects a Nav unit the generator does not accept as BAD_REQUEST without calling it', async () => {
    await expect(
      service.downloadCoverPage({ data: { ...data, recipient: { navUnit: '12a4' } } }),
    ).rejects.toMatchObject({ errorCode: 'BAD_REQUEST', message: 'Invalid Nav unit for cover page' });
    expect(downloadCoverPage).not.toHaveBeenCalled();
  });

  it('hides upstream generator errors behind SERVICE_UNAVAILABLE', async () => {
    downloadCoverPage.mockRejectedValue(new HttpResponseError('BAD_REQUEST', 'Upstream detail', 'generator-id'));

    await expect(service.downloadCoverPage({ data })).rejects.toMatchObject({
      errorCode: 'SERVICE_UNAVAILABLE',
      message: 'Unable to generate cover page',
      correlationId: 'generator-id',
    });
  });

  it('rejects an empty generator response', async () => {
    downloadCoverPage.mockResolvedValue({ foersteside: ' ', loepenummer: '123' });

    await expect(service.downloadCoverPage({ data })).rejects.toMatchObject({
      errorCode: 'SERVICE_UNAVAILABLE',
      message: 'Invalid cover page response',
    });
  });
});
