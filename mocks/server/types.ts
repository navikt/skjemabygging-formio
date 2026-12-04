import type { SendInnApplication, SendInnMainDocument, Submission } from '@navikt/skjemadigitalisering-shared-domain';
import type { Request, Response } from 'express';
import type { EndpointId } from './endpoints';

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

type ExpectedBody = {
  body: unknown;
  /** Dot paths left out of the comparison, such as `attachments.fileIds`. */
  exclude?: string[];
};

/**
 * A fixed response. Without status, json and text the endpoint's default response is sent,
 * so `{ expectBody }` checks the request body and `{ delayMs }` slows the default response down.
 */
type MockResponse = {
  status?: number;
  json?: unknown;
  text?: string;
  headers?: Record<string, string>;
  delayMs?: number;
  /** Responds 400 with the differing paths when the request body does not match. */
  expectBody?: ExpectedBody;
};

type MockHandlerContext = {
  catalogue: Catalogue;
  state: ServerState;
  /** Sends the endpoint's default response. */
  sendDefault: () => Promise<void>;
};

type MockHandler = (req: Request, res: Response, context: MockHandlerContext) => void | Promise<void>;

type EndpointMock = MockResponse | MockHandler;

type Scenario = Partial<Record<EndpointId, EndpointMock>>;

/** The default export of a spec folder's mocks.ts. */
type SpecMocks = {
  forms?: MockForm[];
  drafts?: MockDraft[];
  scenarios?: Record<string, Scenario>;
};

type CatalogueForm = MockForm & { owner: string };
type CatalogueDraft = { draft: MockDraft; owner: string };
type CatalogueScenario = { id: string; owner: string; scenario: Scenario };

type Catalogue = {
  forms: Map<string, CatalogueForm>;
  drafts: Map<string, CatalogueDraft>;
  scenarios: Map<string, CatalogueScenario>;
};

type ServerState = {
  scenario?: CatalogueScenario;
  overrides: Map<EndpointId, MockResponse>;
  /** Drafts that the backend created or updated during the run, by innsendingsId. */
  drafts: Map<string, MockDraft>;
};

/** The part of the state that survives a reload: everything except handler functions. */
type StateSnapshot = {
  scenario?: string;
  overrides: [EndpointId, MockResponse][];
  drafts: MockDraft[];
};

export type {
  Catalogue,
  EndpointMock,
  MockDraft,
  MockDraftDocument,
  MockForm,
  MockFormDefinition,
  MockFormTranslations,
  MockResponse,
  Scenario,
  ServerState,
  SpecMocks,
  StateSnapshot,
};
