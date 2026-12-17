import {
  createActiveTaskService,
  createApplicationActivitiesService,
  createApplicationPdfService,
  createApplicationService,
  createApplicationSubmissionService,
  createCaptchaService,
  createCommonCodesService,
  createCoverPageService,
  createFormService,
  createMergeFileService,
  createNavUnitService,
  createNologinCaptchaService,
  createNologinTokenService,
  createPrefillService,
  createRecipientService,
  createRegisterDataService,
  createStaticPdfService,
  createTeamLogger,
  createTranslationService,
} from '@navikt/skjemadigitalisering-shared-backend';
import { config } from '../config/config';
import { logger } from '../logger';
import AppMetrics from './AppMetrics';
import TranslationsService from './TranslationsService';

const appMetrics: AppMetrics = new AppMetrics();
const {
  familiePdfGeneratorUrl,
  formsApiUrl,
  sendInnConfig,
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
  baseUrl: sendInnConfig.host,
});

const applicationService = createApplicationService({
  baseUrl: sendInnConfig.host,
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
  baseUrl: sendInnConfig.host,
});

const prefillService = createPrefillService({
  baseUrl: sendInnConfig.host,
});

const registerDataService = createRegisterDataService({
  tilleggsstonaderBaseUrl: tilleggsstonaderConfig.host,
});

const applicationActivitiesService = createApplicationActivitiesService({
  baseUrl: sendInnConfig.host,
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
const nologinCaptchaService = createNologinCaptchaService({
  captchaService,
  nologinTokenService,
  logger,
  metrics: {
    appName: 'fyllut',
    registry: appMetrics.register,
  },
});

const applicationSubmissionService = createApplicationSubmissionService({
  applicationService,
  applicationPdfService,
  pdfFooter: {
    envSlug: config.pdfFooterEnvSlug,
    gitSha: config.gitSha,
    monorepoGitSha: config.monorepoGitSha,
    isDelingslenke: config.isDelingslenke,
  },
});

export {
  activeTaskService,
  applicationActivitiesService,
  applicationPdfService,
  applicationService,
  applicationSubmissionService,
  appMetrics,
  commonCodesService,
  coverPageService,
  formService,
  mergeFileService,
  navUnitService,
  nologinCaptchaService,
  nologinTokenService,
  prefillService,
  recipientService,
  registerDataService,
  staticPdfService,
  translationService,
  translationsService,
};
