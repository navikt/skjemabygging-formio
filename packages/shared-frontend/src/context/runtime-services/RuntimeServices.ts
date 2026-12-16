import type {
  ComponentValue,
  DataFetcherElement,
  DataFetcherSourceId,
  Enhet,
  ReceiptSummary,
  SendInnAktivitet,
  SendinnCoverPageRequest,
  Submission,
  SubmissionMethod,
  TranslationLang,
  UploadedFile,
} from '@navikt/skjemadigitalisering-shared-domain';

interface IntegrationHttpHeaders {
  NologinToken?: string;
  'x-innsendingsid'?: string;
  Accept?: string;
}

interface IntegrationHttp {
  get: <T>(url: string, headers?: IntegrationHttpHeaders) => Promise<T>;
  post: <T>(url: string, body: object, headers?: IntegrationHttpHeaders) => Promise<T>;
  put: <T>(url: string, body: object, headers?: IntegrationHttpHeaders) => Promise<T>;
  delete: <T>(url: string, body?: object, headers?: IntegrationHttpHeaders) => Promise<T>;
  postFile: <T>(url: string, body: FormData, headers?: IntegrationHttpHeaders) => Promise<T>;
  MimeType: {
    PDF: string;
  };
  isAuthenticationError: (error: unknown) => boolean;
}

type FormCodeList = 'areaCodes' | 'currencies';

interface FormDataService {
  getActivities: (request?: { dailyTravel?: boolean }) => Promise<SendInnAktivitet[]>;
  getRegisterData: (request: {
    sourceId: DataFetcherSourceId;
    queryParams?: Record<string, string>;
  }) => Promise<DataFetcherElement[]>;
  getCodeList: (codeList: FormCodeList) => Promise<ComponentValue[]>;
  getNavUnits: () => Promise<Enhet[]>;
}

interface DraftRequest {
  formPath: string;
  revision?: number;
  submission: Submission;
  language: TranslationLang;
  submissionMethod?: SubmissionMethod;
}

interface Draft {
  id: string;
  language: TranslationLang;
  submission: Submission;
  modifiedAt: string;
  deleteAt: string;
}

interface ActiveTask {
  id: string;
  modifiedAt: string;
  type: 'draft' | 'attachment';
}

type CreateDraftResult = { status: 'created'; draft: Draft } | { status: 'alreadyExists' };

interface ApplicationService {
  getActiveTasks: (formNumber: string) => Promise<ActiveTask[]>;
  getDraft: (id: string) => Promise<Draft>;
  createDraft: (request: DraftRequest & { force?: boolean }) => Promise<CreateDraftResult>;
  updateDraft: (request: DraftRequest & { id: string }) => Promise<Draft>;
  deleteDraft: (id: string) => Promise<void>;
}

interface SessionService {
  createNoLoginToken: (request?: { honeypot?: string }) => Promise<string | undefined>;
  isAuthenticationError: (error: unknown) => boolean;
}

type AttachmentApplication = { type: 'draft'; id?: string } | { type: 'noLogin'; token?: string };

interface AttachmentService {
  uploadFile: (request: {
    application: AttachmentApplication;
    attachmentId: string;
    file: File;
  }) => Promise<UploadedFile>;
  deleteFile: (request: { application: AttachmentApplication; attachmentId: string; fileId: string }) => Promise<void>;
  downloadFile: (request: {
    application: AttachmentApplication;
    attachmentId: string;
    fileId: string;
  }) => Promise<Blob>;
  deleteAllFilesForAttachment: (request: { application: AttachmentApplication; attachmentId: string }) => Promise<void>;
  deleteAllFiles: (application: AttachmentApplication) => Promise<void>;
}

type SubmissionApplication = { type: 'draft'; id: string } | { type: 'noLogin'; token: string };

interface SubmissionService {
  submit: (request: {
    application: SubmissionApplication;
    formPath: string;
    revision?: number;
    submission: Submission;
    language: TranslationLang;
    submissionMethod?: SubmissionMethod;
  }) => Promise<{ pdfBase64: string; receipt: ReceiptSummary }>;
  createDocument: (request: {
    documentType: 'application' | 'application-with-cover-page';
    formPath: string;
    revision?: number;
    submission: Submission;
    language: TranslationLang;
    submissionMethod?: SubmissionMethod;
    navUnitNumber?: string;
  }) => Promise<Blob>;
}

interface CommonRuntimeServices {
  formData: Pick<FormDataService, 'getNavUnits'>;
}

interface FyllutRuntimeServices extends CommonRuntimeServices {
  host: 'fyllut';
  applications: ApplicationService;
  attachments: AttachmentService;
  formData: FormDataService;
  sessions: SessionService;
  submissions: SubmissionService;
}

interface CoverPageService {
  create: (request: SendinnCoverPageRequest) => Promise<Blob>;
}

interface SendinnRuntimeServices extends CommonRuntimeServices {
  host: 'sendinn';
  coverPage: CoverPageService;
}

export type {
  ActiveTask,
  ApplicationService,
  AttachmentApplication,
  AttachmentService,
  CommonRuntimeServices,
  CoverPageService,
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
};
