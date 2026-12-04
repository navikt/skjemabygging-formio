import type { MockDraft } from '../../types';

type SubmittedApplication = { title?: string; attachments?: { uploadStatus?: string }[] };

/** innsending-api returns the main document base64 encoded. */
const toApplicationResponse = (draft: MockDraft) => {
  const variant = (draft.hoveddokumentVariant ?? {}) as { document?: unknown };
  return {
    ...draft,
    hoveddokumentVariant: {
      ...variant,
      document: Buffer.from(JSON.stringify(variant.document)).toString('base64'),
    },
  };
};

/** The backend sends the main document base64 encoded. Stored drafts keep it decoded, like the drafts in mocks.ts. */
const fromApplicationRequest = (body: MockDraft, innsendingsId: string): MockDraft => {
  const variant = (body.hoveddokumentVariant ?? {}) as { document?: unknown };
  if (typeof variant.document !== 'string') return { ...body, innsendingsId };
  return {
    ...body,
    innsendingsId,
    hoveddokumentVariant: {
      ...variant,
      document: JSON.parse(Buffer.from(variant.document, 'base64').toString('utf-8')),
    },
  };
};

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
