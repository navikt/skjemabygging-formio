import { panel, radio } from '../../../form-builder/components';
import form from '../../../form-builder/form/form';
import { getMockTranslationsFromForm } from '../../../form-builder/shared/utils';

const descriptionParagraphsForm = () => {
  const formNumber = 'descriptionparagraphs';

  return form({
    title: 'Description paragraphs test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          radio({
            key: 'inntekt',
            label: 'Har du inntekt?',
            description: '<p>Første avsnitt i beskrivelsen.</p><p>Andre avsnitt i beskrivelsen.</p>',
          }),
        ],
      }),
    ],
  });
};

const descriptionParagraphsTranslations = () => getMockTranslationsFromForm(descriptionParagraphsForm());

export { descriptionParagraphsForm, descriptionParagraphsTranslations };
