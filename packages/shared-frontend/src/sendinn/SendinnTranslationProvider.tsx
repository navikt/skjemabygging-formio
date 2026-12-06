import { Provider as AkselProvider } from '@navikt/ds-react';
import {
  FormsApiTranslationMap,
  sendinnEntryUtils,
  sendinnLanguageUtils,
  TranslationLang,
} from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router';
import { SessionExpiredMessage } from '../app/error/SessionExpiredMessage';
import http from '../app/http/http';
import { getAkselLocale } from '../app/language/akselLocale';
import SkeletonList from '../app/loading/SkeletonList';
import { useAsyncResource } from '../app/loading/useAsyncResource';
import { LanguageProvider } from '../context/language/LanguageContext';

interface Props {
  children: ReactNode;
  loadGlobalTranslations: (language: TranslationLang) => Promise<FormsApiTranslationMap>;
  onLoadError?: (error: unknown) => void;
}

interface LoadedTranslations {
  language: TranslationLang;
  translations: FormsApiTranslationMap;
  error?: unknown;
}

const noTranslations: FormsApiTranslationMap = {};

const SendinnTranslationProvider = ({ children, loadGlobalTranslations, onLoadError }: Props) => {
  const { pathname, search } = useLocation();
  const currentLanguage = sendinnLanguageUtils.getSelectedLanguage(new URLSearchParams(search));
  const loadTranslations = useCallback(async (): Promise<LoadedTranslations> => {
    if (currentLanguage === 'nb') return { language: currentLanguage, translations: noTranslations };
    try {
      return { language: currentLanguage, translations: await loadGlobalTranslations(currentLanguage) };
    } catch (error) {
      if (http.isAuthenticationError(error)) throw error;
      return { language: currentLanguage, translations: noTranslations, error };
    }
  }, [currentLanguage, loadGlobalTranslations]);
  const resource = useAsyncResource(loadTranslations);
  const fallbackError = resource.data?.error;

  useEffect(() => {
    if (fallbackError) onLoadError?.(fallbackError);
  }, [fallbackError, onLoadError]);

  const { language, translations } = resource.data ?? { language: currentLanguage, translations: noTranslations };
  const loginUrl = sendinnEntryUtils.createLoginUrl(`${sendinnEntryUtils.basePath}${pathname}${search}`);

  return (
    <LanguageProvider
      translations={translations}
      currentLanguage={language}
      availableLanguages={sendinnLanguageUtils.languages}
    >
      <AkselProvider locale={getAkselLocale(language)}>
        {resource.status === 'error' && <SessionExpiredMessage loginUrl={loginUrl} />}
        {resource.status !== 'error' && (resource.data ? children : <SkeletonList size={3} />)}
      </AkselProvider>
    </LanguageProvider>
  );
};

export { SendinnTranslationProvider };
