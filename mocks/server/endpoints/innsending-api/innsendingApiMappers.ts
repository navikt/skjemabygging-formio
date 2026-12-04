import type { SendInnApplication, SendInnMainDocument } from '@navikt/skjemadigitalisering-shared-domain';
import type { MockDraft, MockDraftDocument } from '../../types';

type SubmittedApplication = { title?: string; attachments?: { uploadStatus?: string }[] };

type ApplicationResponse = Omit<MockDraft, 'hoveddokumentVariant'> & { hoveddokumentVariant: SendInnMainDocument };

const encode = (document: MockDraftDocument | null) =>
  document === null ? null : Buffer.from(JSON.stringify(document)).toString('base64');

const decode = (document: string | null): MockDraftDocument | null =>
  document === null ? null : JSON.parse(Buffer.from(document, 'base64').toString('utf-8'));

/** innsending-api returns the JSON variant of the main document base64 encoded. */
const toApplicationResponse = (draft: MockDraft): ApplicationResponse => ({
  ...draft,
  hoveddokumentVariant: { ...draft.hoveddokumentVariant, document: encode(draft.hoveddokumentVariant.document) },
});

/** The backend sends the JSON variant base64 encoded. Stored drafts keep it decoded, like the drafts in mocks.ts. */
const fromApplicationRequest = (body: SendInnApplication, innsendingsId: string): MockDraft => ({
  ...body,
  innsendingsId,
  hoveddokumentVariant: { ...body.hoveddokumentVariant, document: decode(body.hoveddokumentVariant.document) },
});

const toSubmittedResponse = (body: SubmittedApplication, innsendingsId: string) => ({
  innsendingsId,
  submittedAt: '2023-10-10T10:02:00.328667+02:00',
  title: body.title,
  mainDocumentFileId: null,
  attachments: (body.attachments ?? []).map((attachment) => ({
    ...attachment,
    uploadStatus: attachment.uploadStatus === 'LastetOpp' ? 'Innsendt' : attachment.uploadStatus,
  })),
  subsequentSubmissionDeadline: null,
  ettersendingsId: null,
});

export { fromApplicationRequest, toApplicationResponse, toSubmittedResponse };
