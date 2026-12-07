import type { EndpointId } from './endpoints/endpointIds';

type MockResponse = {
  status?: number;
  json?: unknown;
  text?: string;
  headers?: Record<string, string>;
  delayMs?: number;
};

/** A response with content belongs in a named variant in the spec's mocks.ts. */
type InlineMockResponse = {
  status?: number;
  json?: [] | Record<string, never>;
  delayMs?: number;
};

type RecordedRequest = {
  endpoint: EndpointId;
  method: string;
  path: string;
  query: Record<string, unknown>;
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
};

export type { InlineMockResponse, MockResponse, RecordedRequest };
