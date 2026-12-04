import { authEndpoints } from './auth/authEndpoints';
import { formioApiEndpoints } from './formio-api/formioApiEndpoints';
import { formsApiEndpoints } from './forms-api/formsApiEndpoints';
import { innsendingApiEndpoints } from './innsending-api/innsendingApiEndpoints';
import { kodeverkEndpoints } from './kodeverk/kodeverkEndpoints';
import { loggingEndpoints } from './logging/loggingEndpoints';
import { pdfEndpoints } from './pdf/pdfEndpoints';
import { registerDataEndpoints } from './register-data/registerDataEndpoints';

/** Every endpoint the mock server answers, by id. Scenarios and terminal commands pick a response by these ids. */
const endpoints = {
  ...formsApiEndpoints,
  ...formioApiEndpoints,
  ...innsendingApiEndpoints,
  ...registerDataEndpoints,
  ...kodeverkEndpoints,
  ...authEndpoints,
  ...pdfEndpoints,
  ...loggingEndpoints,
};

type EndpointId = keyof typeof endpoints;

const endpointIds = Object.keys(endpoints) as EndpointId[];

const isEndpointId = (id: string): id is EndpointId => (endpointIds as string[]).includes(id);

export { endpointIds, endpoints, isEndpointId };
export type { EndpointId };
