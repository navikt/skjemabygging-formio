import { Provider as AkselProvider } from '@navikt/ds-react';
import { ResponseError, SendinnFormRequest, SendinnFormResult } from '@navikt/skjemadigitalisering-shared-domain';
import { createContext, ReactNode, useCallback, useContext, useEffect } from 'react';
import { ErrorPage } from '../../app/error/ErrorPage';
import { SessionExpiredMessage } from '../../app/error/SessionExpiredMessage';
import { UnavailablePage } from '../../app/error/UnavailablePage';
import http from '../../app/http/http';
import { getAkselLocale } from '../../app/language/akselLocale';
import SkeletonList from '../../app/loading/SkeletonList';
import { useAsyncResource } from '../../app/loading/useAsyncResource';
import { LanguageProvider } from '../../context/language/LanguageContext';
import { LoadSendinnForm } from '../SendinnServices';

interface Props {
  request: SendinnFormRequest;
  loadForm: LoadSendinnForm;
  onLoadError: (error: unknown) => void;
  loginUrl: string;
  children: ReactNode;
}

const SendinnFormContext = createContext<SendinnFormResult | undefined>(undefined);

const isNotFoundError = (error: unknown) => error instanceof ResponseError && error.errorCode === 'NOT_FOUND';

const SendinnFormProvider = ({ request, loadForm, onLoadError, loginUrl, children }: Props) => {
  const resource = useAsyncResource(useCallback(() => loadForm(request), [loadForm, request]));
  const loadError = resource.status === 'error' ? resource.error : undefined;

  useEffect(() => {
    if (loadError && !http.isAuthenticationError(loadError) && !isNotFoundError(loadError)) {
      onLoadError(loadError);
    }
  }, [loadError, onLoadError]);

  if (resource.status === 'loading') return <SkeletonList size={3} />;
  if (resource.status === 'error') {
    const { error } = resource;
    if (http.isAuthenticationError(error)) return <SessionExpiredMessage loginUrl={loginUrl} />;
    if (isNotFoundError(error)) return <UnavailablePage />;
    return <ErrorPage correlationId={error instanceof ResponseError ? error.correlationId : undefined} />;
  }

  const result = resource.data;
  return (
    <SendinnFormContext.Provider value={result}>
      <LanguageProvider
        translations={result.translations}
        currentLanguage={result.language}
        availableLanguages={result.languages}
      >
        <AkselProvider locale={getAkselLocale(result.language)}>{children}</AkselProvider>
      </LanguageProvider>
    </SendinnFormContext.Provider>
  );
};

const useSendinnForm = (): SendinnFormResult => {
  const result = useContext(SendinnFormContext);
  if (!result) throw new Error('Sendinn form context is required');
  return result;
};

export { SendinnFormProvider, useSendinnForm };
