import type { SendInnApplication, SendInnMainDocument, Submission } from '@navikt/skjemadigitalisering-shared-domain';
import type { Request, Response } from 'express';
import type { EndpointId } from './endpoints/endpointIds';
import type { MockResponse, RecordedRequest } from './mockTypes';

type MockFormDefinition = { path: string; title?: string; [key: string]: unknown };

type MockFormTranslations = {
  data: { language: string; i18n: Record<string, string>; [key: string]: unknown };
  [key: string]: unknown;
};

type MockForm = { form: MockFormDefinition; translations?: MockFormTranslations };

/** The JSON variant of the main document, decoded. */
type MockDraftDocument = { language: string; data: Submission };

/**
 * A saved application (mellomlagring) as innsending-api returns it, except that the JSON variant
 * of the main document is decoded. The endpoint encodes it with base64 before it responds.
 */
type MockDraft = Omit<SendInnApplication, 'innsendingsId' | 'hoveddokumentVariant'> & {
  innsendingsId: string;
  hoveddokumentVariant: Omit<SendInnMainDocument, 'document'> & { document: MockDraftDocument | null };
  status?: string;
  endretDato?: string;
  skalSlettesDato?: string;
};

type MockHandlerContext = {
  catalogue: Catalogue;
  state: ServerState;
  /** Sends the endpoint's default response. */
  sendDefault: () => Promise<void>;
};

type MockHandler = (req: Request, res: Response, context: MockHandlerContext) => void | Promise<void>;

type EndpointMock = MockResponse | MockHandler;

type EndpointVariants = Partial<Record<EndpointId, Record<string, EndpointMock>>>;

/** The default export of a spec folder's mocks.ts. */
type SpecMocks = {
  forms?: MockForm[];
  drafts?: MockDraft[];
  endpoints?: EndpointVariants;
};

type CatalogueForm = MockForm & { owner: string };
type CatalogueDraft = { draft: MockDraft; owner: string };
type CatalogueEndpointVariant = { id: string; endpoint: EndpointId; owner: string; mock: EndpointMock };

type Catalogue = {
  forms: Map<string, CatalogueForm>;
  drafts: Map<string, CatalogueDraft>;
  /** Endpoint variants keyed by endpoint id, then `${specId}/${variantName}`. */
  endpoints: Map<EndpointId, Map<string, CatalogueEndpointVariant>>;
};

type ActiveOverride =
  { kind: 'inline'; response: MockResponse } | { kind: 'variant'; variant: CatalogueEndpointVariant };

type ServerState = {
  /** Mutable per-test forms store, seeded from catalogue.forms on create/reset. */
  forms: Map<string, MockForm>;
  /** Mutable per-test drafts store, seeded from catalogue.drafts on create/reset. */
  drafts: Map<string, MockDraft>;
  /** Active per-endpoint overrides, by endpoint id. */
  overrides: Map<EndpointId, ActiveOverride>;
  /** Upstream requests recorded during the current test. */
  requests: RecordedRequest[];
};

type SerializedOverride = { variant: string } | MockResponse;

/** The part of the state that survives a reload: everything except inline handler functions. */
type StateSnapshot = {
  overrides: [EndpointId, SerializedOverride][];
  drafts: MockDraft[];
};

export type {
  ActiveOverride,
  Catalogue,
  CatalogueEndpointVariant,
  EndpointMock,
  EndpointVariants,
  MockDraft,
  MockDraftDocument,
  MockForm,
  MockFormDefinition,
  MockFormTranslations,
  MockResponse,
  RecordedRequest,
  SerializedOverride,
  ServerState,
  SpecMocks,
  StateSnapshot,
};
