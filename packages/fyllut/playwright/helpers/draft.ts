type DraftDocument = { language: string; formRevision?: number; data: { data: Record<string, unknown> } };

// fyllut-backend sends the submission base64 encoded in hoveddokumentVariant.document.
const readDraftDocument = ({ body }: { body: unknown }): DraftDocument => {
  const { hoveddokumentVariant } = body as { hoveddokumentVariant: { document: string } };
  return JSON.parse(Buffer.from(hoveddokumentVariant.document, 'base64').toString('utf-8'));
};

export { readDraftDocument };
