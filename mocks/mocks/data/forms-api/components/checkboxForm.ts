import { checkbox, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const checkboxForm = () => {
  const formNumber = 'checkbox';

  return form({
    title: 'Checkbox component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          checkbox({
            label: 'Avkryssingsboks',
          }),
          checkbox({
            label: 'Avkryssingsboks med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          checkbox({
            label: 'Avkryssingsboks påkrevd',
            validate: {
              required: true,
            },
          }),
          checkbox({
            label: 'Avkryssingsboks ikke påkrevd',
            validate: {
              required: false,
            },
          }),
        ],
      }),
    ],
  });
};

const checkboxTranslations = () => {
  return getMockTranslationsFromForm(checkboxForm());
};

export { checkboxForm, checkboxTranslations };
