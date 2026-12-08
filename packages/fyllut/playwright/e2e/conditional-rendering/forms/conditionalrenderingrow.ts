import {
  container,
  dataGrid,
  form,
  formGroup,
  getMockTranslationsFromForm,
  panel,
  textField,
} from '@mocks/builders/form';

import { parentComponents, rowChildComponents } from './shared';

const conditionalRenderingRowForm = () =>
  form({
    title: 'Betinget visning med sjekk på row',
    formNumber: 'conditionalrenderingrow',
    path: 'conditionalrenderingrow',
    components: [
      panel({
        title: 'Panel 1',
        components: [
          ...parentComponents('1'),
          textField({ label: 'Tekstfelt 1', customConditional: 'show = row.checkbox1' }),
          textField({ label: 'Tekstfelt skjult når avkrysset', customConditional: 'show = !row.checkbox1' }),
        ],
      }),
      panel({
        title: 'Panel 2 med beholder',
        components: [
          ...parentComponents('2'),
          container({ label: 'Beholder', components: [...rowChildComponents('2', 'beholder')] }),
        ],
      }),
      panel({
        title: 'Panel 3 med repeterende data',
        components: [
          ...parentComponents('3'),
          dataGrid({ label: 'Repeterende', components: [...rowChildComponents('3', 'repeterende')] }),
        ],
      }),
      panel({
        title: 'Panel 4 med skjemagruppe',
        components: [
          ...parentComponents('4'),
          formGroup({ label: 'Skjemagruppe', components: [...rowChildComponents('4', 'skjemagruppe')] }),
        ],
      }),
    ],
  });

const conditionalRenderingRowTranslations = () => getMockTranslationsFromForm(conditionalRenderingRowForm());

export { conditionalRenderingRowForm, conditionalRenderingRowTranslations };
