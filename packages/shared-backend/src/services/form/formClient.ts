import { Form } from '@navikt/skjemadigitalisering-shared-domain';
import http from '../../shared/http/http';
import { logger } from '../../shared/logger/logger';

const formsUrl = 'v1/forms';
const formPublicationsUrl = 'v1/form-publications';

const withSearchParams = (url: string, select?: string, revision?: number) => {
  const searchParams = new URLSearchParams();
  if (select) searchParams.set('select', select);
  if (revision) searchParams.set('revision', revision.toString());

  if (searchParams.size > 0) {
    return `${url}?${searchParams}`;
  }

  return url;
};

interface GetFormsProps {
  baseUrl: string;
  select?: string;
}
const getForms = async <T = Form>(props: GetFormsProps): Promise<T[]> => {
  const { baseUrl, select } = props;
  const targetUrl = withSearchParams(`${baseUrl}/${formsUrl}`, select);
  logger.info('Getting forms', { select, targetUrl });

  return await http.get<T[]>(targetUrl);
};

interface GetFormProps {
  baseUrl: string;
  formPath: string;
  revision?: number;
  select?: string;
  timeoutMs?: number;
}
const getForm = async <T = Form>(props: GetFormProps): Promise<T> => {
  const { baseUrl, formPath, revision, select, timeoutMs } = props;
  const targetUrl = withSearchParams(`${baseUrl}/${formsUrl}/${encodeURIComponent(formPath)}`, select, revision);
  logger.info('Getting form', { formPath, select, revision, targetUrl });

  return await http.get<T>(targetUrl, { timeoutMs });
};

interface GetPublishedFormProps {
  baseUrl: string;
  formPath: string;
  timeoutMs?: number;
}
const getPublishedForm = async <T = Form>(props: GetPublishedFormProps): Promise<T> => {
  const { baseUrl, formPath, timeoutMs } = props;
  const targetUrl = `${baseUrl}/${formPublicationsUrl}/${encodeURIComponent(formPath)}`;
  logger.info('Getting published form', { formPath, targetUrl });

  return await http.get<T>(targetUrl, { timeoutMs });
};

const formClient = {
  getForms,
  getForm,
  getPublishedForm,
};

export default formClient;
