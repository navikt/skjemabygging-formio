import {
  createActiveTaskService,
  createApplicationActivitiesService,
  createApplicationPdfService,
  createApplicationService,
  createCaptchaService,
  createCommonCodesService,
  createCoverPageService,
  createFormService,
  createMergeFileService,
  createNavUnitService,
  createNologinTokenService,
  createPrefillService,
  createRecipientService,
  createRegisterDataService,
  createStaticPdfService,
  createTeamLogger,
  createTranslationService,
} from '@navikt/skjemadigitalisering-shared-backend';
import { config } from '../config/config';
import AppMetrics from './AppMetrics';
import TranslationsService from './TranslationsService';

const appMetrics: AppMetrics = new AppMetrics();
const {
  familiePdfGeneratorUrl,
  formsApiUrl,
  innsendingApiConfig,
  skjemabyggingProxyUrl,
  useFormsApiStaging,
  skjemaDir,
  translationDir,
  resourcesDir,
  mocksEnabled,
  kodeverk,
  clientId,
  teamLogsConfig,
  norg2,
  tilleggsstonaderConfig,
} = config;

const teamLogger = createTeamLogger(teamLogsConfig);

const applicationPdfService = createApplicationPdfService({
  baseUrl: familiePdfGeneratorUrl,
  metrics: {
    appName: 'fyllut',
    registry: appMetrics.register,
  },
  teamLogger,
});

const activeTaskService = createActiveTaskService({
  baseUrl: innsendingApiConfig.url,
});

const applicationService = createApplicationService({
  baseUrl: innsendingApiConfig.url,
  metrics: {
    uploadDuration: appMetrics.innsendingApiUploadDuration,
    uploadFileSize: appMetrics.innsendingApiUploadFileSize,
  },
});

const coverPageService = createCoverPageService({
  baseUrl: skjemabyggingProxyUrl,
});

const commonCodesService = createCommonCodesService({
  baseUrl: kodeverk.url,
  consumerId: clientId,
});

const formService = createFormService({
  baseUrl: formsApiUrl,
  formsApiStaging: useFormsApiStaging,
  formsLocation: skjemaDir,
  mocksEnabled,
  metrics: {
    appName: 'fyllut',
    registry: appMetrics.register,
  },
});

const mergeFileService = createMergeFileService({
  baseUrl: innsendingApiConfig.url,
});

const prefillService = createPrefillService({
  baseUrl: innsendingApiConfig.url,
});

const registerDataService = createRegisterDataService({
  tilleggsstonaderBaseUrl: tilleggsstonaderConfig.host,
});

const applicationActivitiesService = createApplicationActivitiesService({
  baseUrl: innsendingApiConfig.url,
});

const navUnitService = createNavUnitService({
  baseUrl: norg2.url,
  consumerId: clientId,
});

const recipientService = createRecipientService({
  baseUrl: formsApiUrl,
});

const staticPdfService = createStaticPdfService({
  baseUrl: formsApiUrl,
});

const translationService = createTranslationService({
  baseUrl: formsApiUrl,
  formsApiStaging: useFormsApiStaging,
  translationsLocation: translationDir,
  globalTranslationsLocation: resourcesDir,
  mocksEnabled,
});

const translationsService = new TranslationsService(config);

const nologinTokenService = createNologinTokenService(config.nologin);
const captchaService = createCaptchaService(config.captcha);

export {
  activeTaskService,
  applicationActivitiesService,
  applicationPdfService,
  applicationService,
  appMetrics,
  captchaService,
  commonCodesService,
  coverPageService,
  formService,
  mergeFileService,
  navUnitService,
  nologinTokenService,
  prefillService,
  recipientService,
  registerDataService,
  staticPdfService,
  translationService,
  translationsService,
};
