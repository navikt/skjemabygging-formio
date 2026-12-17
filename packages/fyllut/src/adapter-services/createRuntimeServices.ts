import {
  createAttachmentService,
  createSessionService,
  FyllutRuntimeServices,
  IntegrationHttp,
} from '@navikt/skjemadigitalisering-shared-frontend';
import createApplicationService from './createApplicationService';
import createFormDataService from './createFormDataService';
import createSubmissionService from './createSubmissionService';

interface Props {
  http: IntegrationHttp;
  backendBaseUrl: string;
  innsendingsId?: string;
}

const createRuntimeServices = ({ http, backendBaseUrl, innsendingsId }: Props): FyllutRuntimeServices => ({
  host: 'fyllut',
  applications: createApplicationService({ http, backendBaseUrl }),
  attachments: createAttachmentService({ http, backendBaseUrl }),
  formData: createFormDataService({ http, backendBaseUrl, innsendingsId }),
  sessions: createSessionService({ http, backendBaseUrl }),
  submissions: createSubmissionService({ http, backendBaseUrl }),
});

export default createRuntimeServices;
