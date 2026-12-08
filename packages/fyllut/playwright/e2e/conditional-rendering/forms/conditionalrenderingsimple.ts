import {
  alert,
  container,
  dataGrid,
  form,
  formGroup,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

import { parentComponents, simpleChildComponents } from './shared';

const conditionalRenderingSimpleForm = () =>
  form({
    title: 'Enkel betinget visning',
    formNumber: 'conditionalrenderingsimple',
    path: 'conditionalrenderingsimple',
    components: [
      panel({
        title: 'Panel 1',
        components: [
          ...parentComponents('1'),
          textField({
            label: 'Tekstfelt 1',
            conditional: { eq: 'true', show: true, when: 'checkbox1' },
          }),
          textField({
            label: 'Tekstfelt skjult når avkrysset',
            conditional: { eq: 'true', show: false, when: 'checkbox1' },
          }),
          textField({
            label: 'Tekstfelt vist når ikke avkrysset',
            conditional: { eq: 'false', show: true, when: 'checkbox1' },
          }),
          alert({
            key: 'alertNotChecked',
            content: '<p>Boksen er ikke avkrysset</p>',
            customConditional: 'show = data.checkbox1 === false;',
          }),
        ],
      }),
      panel({
        title: 'Panel 2 med beholder',
        components: [
          ...parentComponents('2'),
          container({ label: 'Beholder', key: 'beholder', components: [...simpleChildComponents('2', 'beholder')] }),
        ],
      }),
      panel({
        title: 'Panel 3 med repeterende data',
        components: [
          ...parentComponents('3'),
          dataGrid({
            label: 'Repeterende data',
            key: 'repeterende',
            components: [...simpleChildComponents('3', 'repeterende')],
          }),
        ],
      }),
      panel({
        title: 'Panel 4 med skjemagruppe',
        components: [
          ...parentComponents('4'),
          formGroup({
            label: 'Skjemagruppe',
            key: 'skjemagruppe',
            components: [...simpleChildComponents('4', 'skjemagruppe')],
          }),
        ],
      }),
    ],
  });

const conditionalRenderingSimpleTranslations = () => getMockTranslationsFromForm(conditionalRenderingSimpleForm());

export { conditionalRenderingSimpleForm, conditionalRenderingSimpleTranslations };
