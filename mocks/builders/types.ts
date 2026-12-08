/** The parts of a form that builders copy into drafts and request bodies. */
type BuilderForm = {
  title: string;
  path: string;
  properties: { skjemanummer: string; tema: string };
};

export type { BuilderForm };
