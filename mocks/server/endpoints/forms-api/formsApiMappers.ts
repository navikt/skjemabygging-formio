import type { MockFormTranslations } from '../../types';

const toLanguageCode = (language: string) => {
  if (language.startsWith('nn')) return 'nn';
  if (language.startsWith('nb') || language === 'no') return 'nb';
  return 'en';
};

/** Converts a mock form's translations, stored in the formio format, to the forms-api format: one entry per key. */
const toFormsApiTranslations = (translations?: MockFormTranslations) => {
  if (!translations) return [];
  const languageCode = toLanguageCode(translations.data.language);
  return Object.entries(translations.data.i18n).map(([key, value]) => ({ key, [languageCode]: value }));
};

export { toFormsApiTranslations };
