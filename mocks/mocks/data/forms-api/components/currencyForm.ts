import { currency, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const currencyForm = () => {
  const formNumber = 'currency';

  return form({
    title: 'Currency component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          {
            ...currency({ label: 'Beløp' }),
            inputType: undefined,
          },
          currency({
            label: 'Beløp med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
          currency({
            label: 'Heltall',
            inputType: 'numeric',
          }),
        ],
      }),
      panel({
        title: 'Data',
        components: [
          currency({
            label: 'Beløp A',
            key: 'belopA',
          }),
          currency({
            label: 'Beløp B',
            key: 'belopB',
          }),
          {
            ...currency({ label: 'Kalkulert sum', key: 'kalkulertSum' }),
            calculateValue: "value = (data.belopA + data.belopB) || ''",
            readOnly: true,
          },
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          currency({
            label: 'Beløp påkrevd',
          }),
          currency({
            label: 'Beløp ikke påkrevd',
            validate: { required: false },
          }),
        ],
      }),
    ],
  });
};

const currencyTranslations = () => getMockTranslationsFromForm(currencyForm());

export { currencyForm, currencyTranslations };
