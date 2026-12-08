import { checkbox, maalgruppe, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

// Maalgruppe is a hidden data-only component.
// It renders nothing in the UI (renderReact returns empty fragment).
// The keys below (ensligArbSoker, dagpenger) map to maalgruppe types in Maalgruppe.utils.ts.

const maalgruppeForm = () => {
  const formNumber = 'maalgruppe';

  return form({
    title: 'Maalgruppe component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Beregning',
        components: [
          checkbox({
            label: 'Enslig forsørger arbeidssøker',
            key: 'ensligArbSoker',
            validate: { required: false },
          }),
          checkbox({
            label: 'Dagpenger',
            key: 'dagpenger',
            validate: { required: false },
          }),
          maalgruppe(),
        ],
      }),
    ],
  });
};

const maalgruppeTranslations = () => getMockTranslationsFromForm(maalgruppeForm());

export { maalgruppeForm, maalgruppeTranslations };
