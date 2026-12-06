import { Provider as AkselProvider } from '@navikt/ds-react';
import {
  FormsApiTranslationMap,
  sendinnEntryUtils,
  sendinnLanguageUtils,
  TranslationLang,
} from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode, useEffect } from 'react';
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

const noTranslations: FormsApiTranslationMap = {};

const SendinnTranslationProvider = ({ children, loadGlobalTranslations, onLoadError }: Props) => {
  const { pathname, search } = useLocation();
  const currentLanguage = sendinnLanguageUtils.getSelectedLanguage(new URLSearchParams(search));
  const resource = useAsyncResource(
    async () => ({
      language: currentLanguage,
      translations: currentLanguage === 'nb' ? noTranslations : await loadGlobalTranslations(currentLanguage),
    }),
    [currentLanguage, loadGlobalTranslations],
  );
  const loadError = resource.status === 'error' ? resource.error : undefined;
  const sessionExpired = http.isAuthenticationError(loadError);

  useEffect(() => {
    if (loadError && !http.isAuthenticationError(loadError)) onLoadError?.(loadError);
  }, [loadError, onLoadError]);

  const fallback = { language: currentLanguage, translations: noTranslations };
  const { language, translations } = resource.status === 'error' ? fallback : (resource.data ?? fallback);
  const ready = resource.status === 'error' || resource.data !== undefined;
  const loginUrl = sendinnEntryUtils.createLoginUrl(`${sendinnEntryUtils.basePath}${pathname}${search}`);

  return (
    <LanguageProvider
      translations={translations}
      currentLanguage={language}
      availableLanguages={sendinnLanguageUtils.languages}
    >
      <AkselProvider locale={getAkselLocale(language)}>
        {sessionExpired && <SessionExpiredMessage loginUrl={loginUrl} />}
        {!sessionExpired && (ready ? children : <SkeletonList size={3} />)}
      </AkselProvider>
    </LanguageProvider>
  );
};

export { SendinnTranslationProvider };
