import { FetchHeader, http, NavFormioJs } from '@navikt/skjemadigitalisering-shared-components';

const get = async <T>(url: string, headers?: FetchHeader): Promise<T> => {
  try {
    return await http.get(url, headers);
  } catch (e) {
    if (http.isAuthenticationError(e)) {
      handleUnauthenticated();
    }
    throw e;
  }
};

const put = async <T>(url: string, body: object, headers?: FetchHeader): Promise<T> => {
  try {
    return await http.put(url, body, headers);
  } catch (e) {
    if (http.isAuthenticationError(e)) {
      handleUnauthenticated();
    }
    throw e;
  }
};

const post = async <T>(url: string, body: object, headers?: FetchHeader): Promise<T> => {
  try {
    return await http.post(url, body, headers);
  } catch (e) {
    if (http.isAuthenticationError(e)) {
      handleUnauthenticated();
    }
    throw e;
  }
};

const handleUnauthenticated = () => {
  NavFormioJs.Formio.setToken('');
};

const httpBygger = {
  ...http,
  get,
  post,
  put,
};

export default httpBygger;
