import { defineSpecMocks, draft } from '@mocks/builders';
import { draftSaveRaceForm, draftSaveRaceTranslations } from './forms/draftsaverace';

const form = draftSaveRaceForm();
const DRAFT_ID = '7ba1edc9-8635-47ac-864b-4d9033bb28c9';

export default defineSpecMocks({
  forms: [{ form, translations: draftSaveRaceTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: DRAFT_ID,
      submission: { data: { answer: 'Initial answer' }, selfDeclaration: true },
    }),
  ],
});
