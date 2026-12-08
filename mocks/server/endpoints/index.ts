import { authEndpoints } from './auth/authEndpoints';
import type { Endpoint } from './endpoint';
import { type EndpointId, endpointIds, isEndpointId } from './endpointIds';
import { formsApiEndpoints } from './forms-api/formsApiEndpoints';
import { innsendingApiEndpoints } from './innsending-api/innsendingApiEndpoints';
import { kodeverkEndpoints } from './kodeverk/kodeverkEndpoints';
import { loggingEndpoints } from './logging/loggingEndpoints';
import { norg2Endpoints } from './norg2/norg2Endpoints';
import { pdfEndpoints } from './pdf/pdfEndpoints';
import { registerDataEndpoints } from './register-data/registerDataEndpoints';

/** Every endpoint the mock server answers, by id. Endpoint overrides and terminal commands pick a response by these ids. */
const endpointMap = {
  ...formsApiEndpoints,
  ...innsendingApiEndpoints,
  ...registerDataEndpoints,
  ...kodeverkEndpoints,
  ...norg2Endpoints,
  ...authEndpoints,
  ...pdfEndpoints,
  ...loggingEndpoints,
} satisfies Record<EndpointId, Endpoint>;

type MissingFromEndpointIds = Exclude<keyof typeof endpointMap, EndpointId>;
const assertExactEndpointIds: [MissingFromEndpointIds] extends [never] ? true : never = true;
void assertExactEndpointIds;

const endpoints: Record<EndpointId, Endpoint> = endpointMap;

export { endpointIds, endpoints, isEndpointId };
export type { EndpointId };
