import { SharedFrontendConfig } from '@navikt/skjemadigitalisering-shared-domain';
import {
  AppConfigProvider,
  AppTheme,
  ErrorPage,
  http,
  LanguageProvider,
  SendinnApp,
} from '@navikt/skjemadigitalisering-shared-frontend';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { createSendinnServices } from './adapter-services/createSendinnServices';
import { DecoratorLanguageSync } from './DecoratorLanguageSync';
import './pageLayout.css';

const baseUrl = '/sendinn';
const services = createSendinnServices({ baseUrl, http });
const root = createRoot(document.getElementById('root')!);

const renderApp = (config: SharedFrontendConfig) =>
  root.render(
    <StrictMode>
      <BrowserRouter basename={baseUrl}>
        <AppTheme>
          <DecoratorLanguageSync />
          <AppConfigProvider baseUrl={baseUrl} config={config}>
            <SendinnApp services={services} />
          </AppConfigProvider>
        </AppTheme>
      </BrowserRouter>
    </StrictMode>,
  );

const renderBootstrapError = () =>
  root.render(
    <StrictMode>
      <BrowserRouter basename={baseUrl}>
        <AppTheme>
          <LanguageProvider translations={{}} currentLanguage="nb" availableLanguages={['nb']}>
            <ErrorPage />
          </LanguageProvider>
        </AppTheme>
      </BrowserRouter>
    </StrictMode>,
  );

http
  .get<SharedFrontendConfig>(`${baseUrl}/api/config`)
  .then(renderApp)
  .catch((error) => {
    console.error(`Could not fetch config from server: ${error}`);
    renderBootstrapError();
  });
