import { describe, expect, it, vi } from 'vitest';
import type translationClient from './translationClient';
import { loadFormTranslations, loadGlobalTranslations } from './translationLoader';

const baseUrl = 'http://forms-api.test';
const formPath = 'nav123456';

const createClient = (overrides: Record<string, unknown>) =>
  ({
    getFormTranslations: vi.fn(),
    getGlobalTranslations: vi.fn(),
    getPublishedFormTranslations: vi.fn(),
    getPublishedGlobalTranslations: vi.fn(),
    ...overrides,
  }) as unknown as typeof translationClient;

describe('translationLoader', () => {
  it('combines published form translations per key across languages', async () => {
    const client = createClient({
      getPublishedFormTranslations: vi.fn().mockResolvedValue({
        publishedAt: '2026-01-01',
        publishedBy: 'Publisher',
        translations: {
          nn: { Attachment: 'Vedlegg nn', required: 'Du må fylle ut: {{field}} nn' },
          en: { Attachment: 'Attachment en', required: 'You must fill in: {{field}}' },
        },
      }),
    });

    const translations = await loadFormTranslations({
      baseUrl,
      formPath,
      source: 'published',
      languageCodes: ['nn', 'en'],
      client,
    });

    expect(client.getPublishedFormTranslations).toHaveBeenCalledWith({
      baseUrl,
      formPath,
      languageCodes: ['nn', 'en'],
      timeoutMs: undefined,
    });
    expect(translations).toEqual({
      Attachment: { nb: undefined, nn: 'Vedlegg nn', en: 'Attachment en' },
      required: {
        nb: undefined,
        nn: 'Du må fylle ut: {{field}} nn',
        en: 'You must fill in: {{field}}',
      },
    });
  });

  it('fetches published global translations for all languages in one request and keeps published nb', async () => {
    const client = createClient({
      getPublishedGlobalTranslations: vi.fn().mockResolvedValue({
        publishedAt: '2026-01-01',
        publishedBy: 'Publisher',
        translations: {
          nb: { required: 'Published nb' },
          en: { required: 'Published en', Yes: 'Yes' },
        },
      }),
    });

    const translations = await loadGlobalTranslations({
      baseUrl,
      source: 'published',
      languageCodes: ['nb', 'en'],
      client,
    });

    expect(client.getPublishedGlobalTranslations).toHaveBeenCalledOnce();
    expect(client.getPublishedGlobalTranslations).toHaveBeenCalledWith({
      baseUrl,
      languageCodes: ['nb', 'en'],
      timeoutMs: undefined,
    });
    expect(translations).toEqual({
      required: { nb: 'Published nb', en: 'Published en' },
      Yes: { en: 'Yes' },
    });
  });

  it.each([
    {
      name: 'form',
      load: (client: typeof translationClient) =>
        loadFormTranslations({ baseUrl, formPath, source: 'published', languageCodes: ['en'], client }),
    },
    {
      name: 'global',
      load: (client: typeof translationClient) =>
        loadGlobalTranslations({ baseUrl, source: 'published', languageCodes: ['nb', 'en'], client }),
    },
  ])('returns undefined when a published $name response is missing', async ({ load }) => {
    const client = createClient({
      getPublishedFormTranslations: vi.fn().mockResolvedValue(null),
      getPublishedGlobalTranslations: vi.fn().mockResolvedValue(null),
    });

    await expect(load(client)).resolves.toBeUndefined();
  });
});
