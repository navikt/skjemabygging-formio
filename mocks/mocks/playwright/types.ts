interface SpecForm {
  form: any;
  translations?: any;
}

interface SpecDraft {
  innsendingsId: string;
  skjemanr: string;
  [key: string]: unknown;
}

interface SpecCoverPageBody {
  body: { navSkjemaId: string; [key: string]: unknown };
  excludeKeys?: string[];
}

interface SpecData {
  forms?: SpecForm[];
  drafts?: SpecDraft[];
  coverPageBodies?: SpecCoverPageBody[];
}

export type { SpecCoverPageBody, SpecData, SpecDraft, SpecForm };
