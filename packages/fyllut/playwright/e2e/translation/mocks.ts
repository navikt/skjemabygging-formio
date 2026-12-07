import { defineSpecMocks, draft } from '@mocks/builders';
import {
  translationCypress101Form,
  translationCypress101Translations,
  translationSavedLanguageForm,
  translationSavedLanguagePendingForm,
  translationSavedLanguagePendingTranslations,
  translationSavedLanguageTranslations,
  translationUnpublishedLanguageForm,
  translationUnpublishedLanguageTranslations,
} from './form';

const savedPublishedForm = translationSavedLanguageForm();
const savedPendingForm = translationSavedLanguagePendingForm();

const PUBLISHED_EN_DRAFT_ID = '7a1c0001-76d7-4ebd-90d4-34448ebcccc1';
const PUBLISHED_NN_DRAFT_ID = '7a1c0002-76d7-4ebd-90d4-34448ebcccc2';
const PENDING_EN_DRAFT_ID = '7a1c0003-76d7-4ebd-90d4-34448ebcccc3';

export default defineSpecMocks({
  forms: [
    { form: translationCypress101Form(), translations: translationCypress101Translations() },
    { form: translationUnpublishedLanguageForm(), translations: translationUnpublishedLanguageTranslations() },
    { form: savedPublishedForm, translations: translationSavedLanguageTranslations() },
    { form: savedPendingForm, translations: translationSavedLanguagePendingTranslations() },
  ],
  drafts: [
    draft(savedPublishedForm, {
      innsendingsId: PUBLISHED_EN_DRAFT_ID,
      language: 'en',
      submission: { data: { explanation: 'Saved answer' } },
    }),
    draft(savedPublishedForm, {
      innsendingsId: PUBLISHED_NN_DRAFT_ID,
      language: 'nn',
      submission: { data: { explanation: 'Saved answer' } },
    }),
    draft(savedPendingForm, {
      innsendingsId: PENDING_EN_DRAFT_ID,
      language: 'en',
      submission: { data: { explanation: 'Saved answer' } },
    }),
  ],
});

export { PENDING_EN_DRAFT_ID, PUBLISHED_EN_DRAFT_ID, PUBLISHED_NN_DRAFT_ID };
