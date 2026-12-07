import { defineSpecMocks, draft } from '@mocks/builders';
import { rendererInitializationForm, rendererInitializationTranslations } from './forms/rendererinitialization';

const form = rendererInitializationForm();
const savedDraftId = 'a5230708-d0b1-4d2f-b30a-6c6519e67027';

const savedDraft = draft(form, {
  innsendingsId: savedDraftId,
  language: 'nb',
  submission: { data: { answer: 'Saved answer' } },
  endretDato: '2026-09-29T12:00:00.000Z',
  skalSlettesDato: '2026-10-27T12:00:00.000Z',
});

const encodedSavedDraft = {
  ...savedDraft,
  hoveddokumentVariant: {
    ...savedDraft.hoveddokumentVariant,
    document: Buffer.from(JSON.stringify(savedDraft.hoveddokumentVariant.document)).toString('base64'),
  },
};

export default defineSpecMocks({
  forms: [{ form, translations: rendererInitializationTranslations() }],
  drafts: [savedDraft],
  endpoints: {
    'innsending.createDraft': {
      'saved-draft': { status: 201, json: encodedSavedDraft },
    },
  },
});
