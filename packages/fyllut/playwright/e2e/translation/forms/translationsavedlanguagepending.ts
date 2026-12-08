import { createSavedLanguageForm, createSavedLanguageTranslations } from './shared';

const translationSavedLanguagePendingForm = () =>
  createSavedLanguageForm('translationsavedlanguagepending', 'TRANSLATION-SAVED-LANGUAGE-PENDING', 'pending');

const translationSavedLanguagePendingTranslations = () =>
  createSavedLanguageTranslations('translationsavedlanguagepending', '124');

export { translationSavedLanguagePendingForm, translationSavedLanguagePendingTranslations };
