import { defineSpecMocks } from '../../../../../../mocks/server/defineSpecMocks';
import draftWithIdentity from './draft-with-identity.json';
import draftWithoutPersonData from './draft-without-person-data.json';
import { resumedDraftPrefillForm, resumedDraftPrefillTranslations } from './form';

export default defineSpecMocks({
  forms: [{ form: resumedDraftPrefillForm(), translations: resumedDraftPrefillTranslations() }],
  drafts: [draftWithoutPersonData, draftWithIdentity],
  scenarios: {
    'prefill-fails': {
      'innsending.prefillData': { status: 400, json: { message: 'Ugyldig forespørsel' } },
    },
  },
});
