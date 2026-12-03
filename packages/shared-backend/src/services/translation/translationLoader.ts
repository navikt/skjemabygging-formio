import {
  FormsApiTranslation,
  FormsApiTranslationMap,
  PublishedTranslations,
  TranslationLang,
} from '@navikt/skjemadigitalisering-shared-domain';
import translationClient from './translationClient';
import { convertI18nTranslationsToFormsApiTranslationMap, convertToFormsApiTranslationMap } from './translationMapper';

type TranslationClient = typeof translationClient;

type TranslationSourceOptions =
  { source: 'latest'; languageCodes?: TranslationLang[] } | { source: 'published'; languageCodes: TranslationLang[] };

type LoadGlobalTranslationsProps = TranslationSourceOptions & {
  baseUrl: string;
  timeoutMs?: number;
  client?: TranslationClient;
};

type LoadFormTranslationsProps = LoadGlobalTranslationsProps & { formPath: string };

const mapTranslationRows = (translations?: FormsApiTranslation[]) =>
  translations ? convertToFormsApiTranslationMap(translations) : undefined;

// Published translations are dictionaries per language, the same shape Fyllut reads from the static files.
const mapPublishedTranslations = (response?: PublishedTranslations) =>
  response ? convertI18nTranslationsToFormsApiTranslationMap(response.translations) : undefined;

// Returns undefined when forms-api responds without content, so each service decides whether that is an error.
const loadFormTranslations = async ({
  client = translationClient,
  ...props
}: LoadFormTranslationsProps): Promise<FormsApiTranslationMap | undefined> => {
  const { baseUrl, formPath, languageCodes, timeoutMs } = props;
  if (props.source === 'latest') {
    return mapTranslationRows(await client.getFormTranslations({ baseUrl, formPath, languageCodes, timeoutMs }));
  }

  return mapPublishedTranslations(
    await client.getPublishedFormTranslations({ baseUrl, formPath, languageCodes: props.languageCodes, timeoutMs }),
  );
};

const loadGlobalTranslations = async ({
  client = translationClient,
  ...props
}: LoadGlobalTranslationsProps): Promise<FormsApiTranslationMap | undefined> => {
  const { baseUrl, languageCodes, timeoutMs } = props;
  if (props.source === 'latest') {
    return mapTranslationRows(await client.getGlobalTranslations({ baseUrl, languageCodes, timeoutMs }));
  }

  return mapPublishedTranslations(
    await client.getPublishedGlobalTranslations({ baseUrl, languageCodes: props.languageCodes, timeoutMs }),
  );
};

export { loadFormTranslations, loadGlobalTranslations };
export type { TranslationClient };
