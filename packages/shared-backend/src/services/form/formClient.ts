import { Form } from '@navikt/skjemadigitalisering-shared-domain';
import http from '../../shared/http/http';
import { logger } from '../../shared/logger/logger';

const formsUrl = 'v1/forms';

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
}
const getForm = async <T = Form>(props: GetFormProps): Promise<T> => {
  const { baseUrl, formPath, revision, select } = props;
  const targetUrl = withSearchParams(`${baseUrl}/${formsUrl}/${formPath}`, select, revision);

  logger.info('Getting form', { formPath, select, targetUrl });

  return await http.get<T>(targetUrl);
};

const formClient = {
  getForms,
  getForm,
};

export default formClient;
