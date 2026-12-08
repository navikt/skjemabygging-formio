import { createSavedLanguageForm, createSavedLanguageTranslations } from './shared';

const translationSavedLanguageForm = () =>
  createSavedLanguageForm('translationsavedlanguage', 'TRANSLATION-SAVED-LANGUAGE', 'published');

const translationSavedLanguageTranslations = () => createSavedLanguageTranslations('translationsavedlanguage', '123');

export { translationSavedLanguageForm, translationSavedLanguageTranslations };
