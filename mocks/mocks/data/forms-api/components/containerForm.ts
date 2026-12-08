import { container, panel, textField } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const containerForm = () => {
  const formNumber = 'container';

  return form({
    title: 'Container component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          container({
            label: 'Beholder med synlig overskrift',
            key: 'beholderSynlig',
            hideLabel: false,
            components: [textField({ label: 'Tekstfelt i beholder' })],
          }),
          container({
            label: 'Beholder med skjult overskrift',
            key: 'beholderSkjult',
            hideLabel: true,
            components: [textField({ label: 'Tekstfelt i beholder med skjult overskrift' })],
          }),
        ],
      }),
    ],
  });
};

const containerTranslations = () => getMockTranslationsFromForm(containerForm());

export { containerForm, containerTranslations };
