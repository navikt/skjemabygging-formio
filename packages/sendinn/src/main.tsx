import '@navikt/ds-css/dist/index.css';
import { Theme } from '@navikt/ds-react';
import { SendinnFrontendConfig } from '@navikt/skjemadigitalisering-shared-domain';
import {
  AppConfigProvider,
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

const renderApp = (config: SendinnFrontendConfig) =>
  root.render(
    <StrictMode>
      <Theme theme="light">
        <BrowserRouter basename={baseUrl}>
          <DecoratorLanguageSync />
          <AppConfigProvider baseUrl={baseUrl} config={config}>
            <SendinnApp services={services} />
          </AppConfigProvider>
        </BrowserRouter>
      </Theme>
    </StrictMode>,
  );

const renderBootstrapError = () =>
  root.render(
    <StrictMode>
      <Theme theme="light">
        <LanguageProvider translations={{}} currentLanguage="nb" availableLanguages={['nb']}>
          <ErrorPage />
        </LanguageProvider>
      </Theme>
    </StrictMode>,
  );

http
  .get<SendinnFrontendConfig>(`${baseUrl}/api/config`)
  .then(renderApp)
  .catch((error) => {
    console.error(`Could not fetch config from server: ${error}`);
    renderBootstrapError();
  });
