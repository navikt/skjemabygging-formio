import type { UploadedFile } from '@navikt/skjemadigitalisering-shared-domain';
import type { LogMetadata } from '../../shared';
import type { MetricServiceConfig } from '../metrics/metricService';
import applicationClient from './applicationClient';
import { createApplicationMetrics } from './applicationMetrics';
import type {
  ApplicationType,
  DownloadedAttachment,
  DraftResponse,
  SubmitApplicationRequest,
  SubmitApplicationResponse,
} from './applicationTypes';

type ApplicationClient = Pick<
  typeof applicationClient,
  | 'getApplication'
  | 'createApplication'
  | 'updateApplication'
  | 'deleteApplication'
  | 'uploadAttachment'
  | 'deleteAttachment'
  | 'downloadAttachment'
  | 'submitApplication'
>;

interface CreateApplicationServiceProps {
  baseUrl: string;
  metrics?: MetricServiceConfig;
  client?: ApplicationClient;
}

interface ApplicationBaseProps {
  accessToken: string;
  innsendingsId: string;
  correlationId?: string;
  logMeta?: LogMetadata;
}

interface CreateApplicationProps extends ApplicationBaseProps {
  body: object;
  force?: boolean;
  envQualifier?: string;
}

interface UpdateApplicationProps extends ApplicationBaseProps {
  body: object;
}

interface AttachmentBaseProps extends ApplicationBaseProps {
  attachmentId: string;
  type: ApplicationType;
}

interface UploadAttachmentProps extends AttachmentBaseProps {
  fileBlob: Blob;
  fileName: string;
}

interface DeleteAttachmentProps extends ApplicationBaseProps {
  attachmentId: string;
  fileId?: string;
  type: ApplicationType;
}

interface DownloadAttachmentProps extends AttachmentBaseProps {
  fileId: string;
}

interface SubmitApplicationProps extends ApplicationBaseProps {
  body: SubmitApplicationRequest;
  type: ApplicationType;
}

interface DeleteApplicationProps extends ApplicationBaseProps {
  type: ApplicationType;
}

type ApplicationService = {
  getApplication: <T>(props: ApplicationBaseProps) => Promise<T>;
  createApplication: <T>(props: CreateApplicationProps) => Promise<DraftResponse<T>>;
  updateApplication: <T>(props: UpdateApplicationProps) => Promise<T>;
  deleteApplication: (props: DeleteApplicationProps) => Promise<void>;
  uploadAttachment: (props: UploadAttachmentProps) => Promise<UploadedFile>;
  deleteAttachment: (props: DeleteAttachmentProps) => Promise<void>;
  downloadAttachment: (props: DownloadAttachmentProps) => Promise<DownloadedAttachment>;
  submitApplication: (props: SubmitApplicationProps) => Promise<SubmitApplicationResponse>;
};

const createApplicationService = ({
  baseUrl,
  metrics: metricsConfig,
  client = applicationClient,
}: CreateApplicationServiceProps): ApplicationService => {
  const metrics = createApplicationMetrics(metricsConfig);

  const getApplication = async <T>(props: ApplicationBaseProps) =>
    await client.getApplication<T>({ ...props, baseUrl });

  const createApplication = async <T>(props: CreateApplicationProps) =>
    await client.createApplication<T>({ ...props, baseUrl });

  const updateApplication = async <T>(props: UpdateApplicationProps) =>
    await client.updateApplication<T>({ ...props, baseUrl });

  const deleteApplication = async (props: DeleteApplicationProps) =>
    await client.deleteApplication({ ...props, baseUrl });

  const uploadAttachment = async (props: UploadAttachmentProps) => {
    const timer = metrics.uploadDuration.start({ type: props.type });
    let uploadError = false;
    try {
      return await client.uploadAttachment({ ...props, baseUrl });
    } catch (error) {
      uploadError = true;
      throw error;
    } finally {
      metrics.uploadFileSize.observe(props.fileBlob.size, { type: props.type, error: String(uploadError) });
      if (uploadError) {
        timer.failure();
      } else {
        timer.success();
      }
    }
  };

  const deleteAttachment = async (props: DeleteAttachmentProps) => await client.deleteAttachment({ ...props, baseUrl });

  const downloadAttachment = async (props: DownloadAttachmentProps) =>
    await client.downloadAttachment({ ...props, baseUrl });

  const submitApplication = async (props: SubmitApplicationProps) =>
    await client.submitApplication({ ...props, baseUrl });

  return {
    createApplication,
    deleteApplication,
    deleteAttachment,
    downloadAttachment,
    getApplication,
    submitApplication,
    updateApplication,
    uploadAttachment,
  };
};

export { createApplicationService };
export type { ApplicationService };
