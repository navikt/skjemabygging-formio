import type { EndpointId } from './endpoints/endpointIds';

/** Inline or variant response data returned by an overridden mock endpoint. */
type MockResponse = {
  status?: number;
  json?: unknown;
  text?: string;
  headers?: Record<string, string>;
  delayMs?: number;
};

/**
 * Response a test may pass inline to mockEndpoint: a status, a delay or empty data.
 * A response with content belongs in a named variant in the spec's mocks.ts.
 */
type InlineMockResponse = {
  status?: number;
  json?: [] | Record<string, never>;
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

export type { InlineMockResponse, MockResponse, RecordedRequest };
