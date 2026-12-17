import {
  FormWithLanguages,
  ResponseError,
  SendinnFormRequest,
  SubmissionType,
  TEXTS,
} from '@navikt/skjemadigitalisering-shared-domain';
import { createSendinnFormService } from './sendinnFormService';

const createForm = (): FormWithLanguages => ({
  path: 'nav123456',
  title: 'Source application',
  skjemanummer: 'NAV 12-34.56',
  revision: 3,
  status: 'published',
  publicationId: 'publication-3',
  publishedLanguages: ['en'],
  languages: ['nb', 'en'],
  properties: {
    skjemanummer: 'NAV 12-34.56',
    tema: 'GEN',
    submissionTypes: ['PAPER'],
    subsequentSubmissionTypes: ['PAPER', 'DIGITAL'],
  },
  components: [
    { type: 'textfield', key: 'applicationQuestion', label: 'Application only' },
    { type: 'attachment', key: 'first', label: 'First document', properties: { vedleggskode: 'N1' } },
    { type: 'attachment', key: 'second', label: 'Second document', properties: { vedleggskode: 'N2' } },
  ],
});

describe('createSendinnFormService', () => {
  const getForm = vi.fn();
  const getTranslations = vi.fn();
  const service = createSendinnFormService({
    contentService: { getForm, getTranslations },
    enabledSubmissionMethods: ['paper'],
  });
  const request: SendinnFormRequest = { formPath: 'nav123456', language: 'nb', attachmentFilter: [] };

  beforeEach(() => {
    vi.resetAllMocks();
    getForm.mockResolvedValue(createForm());
    getTranslations.mockResolvedValue({ 'First document': { en: 'First translated document' } });
  });

  it('returns the paper form with available submission methods, language, translations and publication metadata', async () => {
    const source = createForm();
    source.properties.submissionTypes = ['DIGITAL'];
    source.properties.subsequentSubmissionTypes = ['PAPER', 'DIGITAL', 'DIGITAL_NO_LOGIN'];
    getForm.mockResolvedValue(source);

    const result = await service.getForm({ ...request, language: 'en', attachmentFilter: ['N2'] });

    expect(result).toMatchObject({
      language: 'en',
      languages: ['nb', 'en'],
      attachmentFilter: ['N2'],
      submissionMethods: ['digital', 'paper'],
      translations: { 'First document': { en: 'First translated document' } },
      form: {
        revision: 3,
        publicationId: 'publication-3',
        publishedLanguages: ['en'],
        properties: { submissionTypes: ['PAPER'] },
      },
    });
  });

  it('returns empty submissionMethods when all permitted methods are switched off by release control', async () => {
    const source = createForm();
    source.properties.subsequentSubmissionTypes = ['DIGITAL_NO_LOGIN'];
    getForm.mockResolvedValue(source);

    const result = await service.getForm(request);

    expect(result.submissionMethods).toEqual([]);
  });

  it('includes digitalnologin when both form and release control enable it', async () => {
    const noLoginService = createSendinnFormService({
      contentService: { getForm, getTranslations },
      enabledSubmissionMethods: ['paper', 'digitalnologin'],
    });
    const source = createForm();
    source.properties.subsequentSubmissionTypes = ['DIGITAL_NO_LOGIN'];
    getForm.mockResolvedValue(source);

    const result = await noLoginService.getForm(request);

    expect(result.submissionMethods).toEqual(['digitalnologin']);
  });

  it.each<[SubmissionType[] | undefined]>([[['STATIC_PDF']], [undefined]])(
    'rejects source subsequentSubmissionTypes %j with NOT_FOUND',
    async (types) => {
      const form = createForm();
      form.properties.submissionTypes = ['PAPER'];
      Object.assign(form.properties, { subsequentSubmissionTypes: types });
      getForm.mockResolvedValue(form);

      await expect(service.getForm(request)).rejects.toMatchObject({ errorCode: 'NOT_FOUND' });
      expect(getTranslations).not.toHaveBeenCalled();
    },
  );

  it('falls back to Bokmål for an unpublished language without requesting its translations', async () => {
    const result = await service.getForm({ ...request, language: 'nn' });
    expect(result).toMatchObject({ language: 'nb', languages: ['nb', 'en'] });
    expect(result.translations.required).toEqual({ nb: TEXTS.validering.required });
    expect(getTranslations).not.toHaveBeenCalled();
  });

  it('adds country names and validation defaults below the form translations', async () => {
    getTranslations.mockResolvedValue({ Sverige: { en: 'Kingdom of Sweden' }, required: { en: 'Required' } });

    const { translations } = await service.getForm({ ...request, language: 'en' });

    expect(translations.Norge).toMatchObject({ nb: 'Norge', en: 'Norway' });
    expect(translations.Sverige).toEqual({ en: 'Kingdom of Sweden' });
    expect(translations.required).toEqual({ en: 'Required', nb: TEXTS.validering.required });
  });

  it('preserves a correlated form failure', async () => {
    const error = new ResponseError('SERVICE_UNAVAILABLE', 'Unable to load form', 'upstream-form-id');
    getForm.mockRejectedValue(error);

    await expect(service.getForm(request)).rejects.toBe(error);
    expect(getTranslations).not.toHaveBeenCalled();
  });

  it('preserves a correlated translation outage rather than returning an empty form', async () => {
    const error = new ResponseError(
      'SERVICE_UNAVAILABLE',
      'Unable to load form translations',
      'upstream-translations-id',
    );
    getTranslations.mockRejectedValue(error);
    await expect(service.getForm({ ...request, language: 'en' })).rejects.toBe(error);
  });

  it('does not interpret missing translations as a missing form', async () => {
    getTranslations.mockRejectedValue(
      new ResponseError('NOT_FOUND', 'Missing translations', 'upstream-translations-id'),
    );
    await expect(service.getForm({ ...request, language: 'en' })).rejects.toMatchObject({
      errorCode: 'SERVICE_UNAVAILABLE',
      correlationId: 'upstream-translations-id',
    });
  });

  it.each(['identity', 'languages'])('rejects invalid trusted %s metadata', async (field) => {
    const source = createForm();
    if (field === 'identity') source.path = 'anotherform';
    else source.languages = undefined;
    getForm.mockResolvedValue(source);

    await expect(service.getForm(request)).rejects.toMatchObject({ errorCode: 'SERVICE_UNAVAILABLE' });
  });
});
