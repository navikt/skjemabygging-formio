import { identity, panel } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const identityTestForm = () => {
  const formNumber = 'identity';

  return form({
    title: 'Identity component test form',
    formNumber: formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Standard',
        components: [identity({ key: 'identitet1' })],
      }),
      panel({
        title: 'Tilpasset ledetekst',
        components: [
          {
            ...identity({ key: 'identitet2' }),
            customLabels: { doYouHaveIdentityNumber: 'Har du et gyldig identitetsdokument?' },
          },
        ],
      }),
    ],
  });
};

const identityTranslations = () => getMockTranslationsFromForm(identityTestForm());

export { identityTestForm, identityTranslations };
