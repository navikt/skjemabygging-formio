import {
  AppConfigProvider,
  ErrorBoundary,
  ErrorPage,
  ErrorPageLayout,
  FormContainer,
  FrontendLogger,
  FrontPageButton,
  getAkselLocale,
  getAvailableLanguages,
  getCurrentLanguage,
  http,
  MyPageLink,
  navUrls,
  NotFoundContent,
  ReportBugLink,
  resolveActiveLanguage,
  ServerErrorContent,
  SessionExpiredContent,
  SessionExpiredMessage,
  SkeletonList,
  UnavailablePage,
  useAppConfig,
} from './app';
import CountrySelect from './components/country-select/CountrySelect';
import CurrencySelect from './components/currency-select/CurrencySelect';
import FormErrorSummary from './components/error-summary/FormErrorSummary';
import ValidationExclamationIcon from './components/icons/ValidationExclamationIcon';
import NavUnitSelect from './components/nav-unit-select/NavUnitSelect';
import { useNavUnits } from './components/nav-unit-select/useNavUnits';
import SkyraSurvey from './components/skyra-survey/SkyraSurvey';
import { ApplicationProvider, useApplication } from './context/application/ApplicationContext';
import {
  FormDefinitionProvider,
  useFormDefinition,
  useFormDefinitionComponents,
  useFormDefinitionForm,
  useFormDefinitionPanels,
  useFormDefinitionSubmissionMethod,
} from './context/form-definition/FormDefinitionContext';
import { applyInitialValuesToSubmission } from './context/form-definition/initialSubmissionValues';
import { LanguageProvider, useLanguage } from './context/language/LanguageContext';
import { RuntimeServicesProvider, useRuntimeServices } from './context/runtime-services/RuntimeServicesContext';
import { createAttachmentService } from './context/runtime-services/createAttachmentService';
import { createSessionService } from './context/runtime-services/createSessionService';
import { solvePow } from './context/runtime-services/powWorker';
import { StateStoreProvider } from './context/state/StateContext';
import { SubmissionStateProvider, useSubmissionState } from './context/state/SubmissionStateContext';
import { ValidationProvider } from './context/validation/ValidationContext';
import { RenderSummaryForm } from './form-components';
import { applyPrefillDataToForm, getFormPrefillKeys, initializeDigitalDraft, RenderForm } from './fyllut';
import {
  formatDraftLogMessage,
  getDraftFailureMetadata,
  shouldLogDraftFailure,
} from './fyllut/draft/draftFailureUtils';
import { resolveDefaultSubmissionMethod } from './fyllut/submission-method/submissionMethodResolution';
import { SendinnApp } from './sendinn';
import { b64toBlob } from './utils/blob';

const sharedFrontendPackageName = '@navikt/skjemadigitalisering-shared-frontend';

export type { AppConfigContextValue, ErrorContentProps, FetchHeader, LoggerConfig } from './app';
export type { CountrySelectProps } from './components/country-select/CountrySelect';
export type { CurrencySelectProps } from './components/currency-select/CurrencySelect';
export type { NavUnitSelectProps } from './components/nav-unit-select/NavUnitSelect';
export type { UseNavUnitsOptions } from './components/nav-unit-select/useNavUnits';
export type { SkyraSurveyProps } from './components/skyra-survey/SkyraSurvey';
export type {
  ApplicationContextValue,
  ApplicationEnvironment,
  ApplicationLogger,
} from './context/application/ApplicationContext';
export type { LanguageConfig, LanguageContextValue } from './context/language/LanguageContext';
export type {
  ActiveTask,
  ApplicationService,
  AttachmentApplication,
  AttachmentService,
  CommonRuntimeServices,
  CreateDraftResult,
  Draft,
  DraftRequest,
  FormCodeList,
  FormDataService,
  FyllutRuntimeServices,
  IntegrationHttp,
  IntegrationHttpHeaders,
  SendinnRuntimeServices,
  SessionService,
  SubmissionApplication,
  SubmissionService,
} from './context/runtime-services/RuntimeServices';
export type { CreateAttachmentServiceProps } from './context/runtime-services/createAttachmentService';
export type { CreateSessionServiceProps } from './context/runtime-services/createSessionService';
export type { FieldStateStore } from './context/state/StateContext';
export type { FieldError, ValidationContextType } from './context/validation/ValidationContext';
export type {
  FormComponentProps,
  FormComponentRegistry,
  HandleAttachmentDownloadFile,
  RenderSummaryFormProps,
  SummaryRendererAppConfig,
  SummaryRendererConfig,
} from './form-components';
export type { DigitalDraftInitialization, IntegrationContextValue, IntegrationEvent, RenderFormProps } from './fyllut';
export type { LoadSendinnForm, SendinnServices } from './sendinn';
export {
  AppConfigProvider,
  ApplicationProvider,
  applyInitialValuesToSubmission,
  applyPrefillDataToForm,
  b64toBlob,
  CountrySelect,
  createAttachmentService,
  createSessionService,
  CurrencySelect,
  ErrorBoundary,
  ErrorPage,
  ErrorPageLayout,
  formatDraftLogMessage,
  FormContainer,
  FormDefinitionProvider,
  FormErrorSummary,
  FrontendLogger,
  FrontPageButton,
  getAkselLocale,
  getAvailableLanguages,
  getCurrentLanguage,
  getDraftFailureMetadata,
  getFormPrefillKeys,
  http,
  initializeDigitalDraft,
  LanguageProvider,
  MyPageLink,
  NavUnitSelect,
  navUrls,
  NotFoundContent,
  RenderForm,
  RenderSummaryForm,
  ReportBugLink,
  resolveActiveLanguage,
  resolveDefaultSubmissionMethod,
  RuntimeServicesProvider,
  SendinnApp,
  ServerErrorContent,
  SessionExpiredContent,
  SessionExpiredMessage,
  sharedFrontendPackageName,
  shouldLogDraftFailure,
  SkeletonList,
  SkyraSurvey,
  solvePow,
  StateStoreProvider,
  SubmissionStateProvider,
  UnavailablePage,
  useAppConfig,
  useApplication,
  useFormDefinition,
  useFormDefinitionComponents,
  useFormDefinitionForm,
  useFormDefinitionPanels,
  useFormDefinitionSubmissionMethod,
  useLanguage,
  useNavUnits,
  useRuntimeServices,
  useSubmissionState,
  ValidationExclamationIcon,
  ValidationProvider,
};
