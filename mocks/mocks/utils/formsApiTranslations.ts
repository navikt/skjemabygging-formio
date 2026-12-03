const toFormsApiTranslations = (translations: any) => {
  const translationData = translations?.data;
  if (!translationData) {
    return [];
  }

  const language = translationData.language.startsWith('nn')
    ? 'nn'
    : translationData.language.startsWith('nb') || translationData.language === 'no'
      ? 'nb'
      : 'en';
  return Object.entries(translationData.i18n).map(([key, value]) => ({
    key,
    [language]: value,
  }));
};

export { toFormsApiTranslations };
