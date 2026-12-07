import type { EndpointId } from './endpoints/endpointIds';

/** Inline or variant response data returned by an overridden mock endpoint. */
type MockResponse = {
  status?: number;
  json?: unknown;
  text?: string;
  headers?: Record<string, string>;
  delayMs?: number;
};

/** Upstream request recorded by the mock server before responding. */
type RecordedRequest = {
  endpoint: EndpointId;
  method: string;
  path: string;
  query: Record<string, unknown>;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
};

export type { MockResponse, RecordedRequest };
