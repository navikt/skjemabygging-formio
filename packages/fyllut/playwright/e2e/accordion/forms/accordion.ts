import { accordion, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const accordionForm = () => {
  const formNumber = 'accordion';

  return form({
    title: 'Accordion component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          accordion({
            label: 'Trekkspill',
            accordionValues: [
              { title: 'Åpen seksjon', content: '<p>Innhold i åpen seksjon</p>', defaultOpen: true },
              { title: 'Lukket seksjon', content: '<p>Innhold i lukket seksjon</p>' },
              {
                title: 'Formatert seksjon',
                content:
                  '<p><strong>Uthevet tekst</strong> og <a target="_blank" rel="noopener noreferrer" href="https://www.nav.no/">Lenke til Nav</a></p>',
              },
            ],
          }),
        ],
      }),
    ],
  });
};

const insertLanguage = (value: string) => {
  const closingTag = /(<\/[^>]+>$)/;
  return closingTag.test(value) ? value.replace(closingTag, ' (en)$1') : `${value} (en)`;
};

const accordionTranslations = () => {
  const formData = accordionForm();
  const translations = getMockTranslationsFromForm(formData);

  // getMockTranslationsFromForm does not traverse accordionValues, so add item translations here.
  for (const panelComp of formData.components) {
    for (const comp of panelComp.components ?? []) {
      if (comp.type === 'accordion' && 'accordionValues' in comp && Array.isArray(comp.accordionValues)) {
        for (const item of comp.accordionValues) {
          if (item.title) translations.data.i18n[item.title] = insertLanguage(item.title);
          if (item.content) translations.data.i18n[item.content] = insertLanguage(item.content);
        }
      }
    }
  }

  return translations;
};

export { accordionForm, accordionTranslations };
