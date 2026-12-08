import { form, getMockTranslationsFromForm, identity, panel } from '@mocks/builders/form';

const identityForm = () => {
  const formNumber = 'identity';

  return form({
    title: 'Identity component test form',
    formNumber,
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

const identityTranslations = () => getMockTranslationsFromForm(identityForm());

export { identityForm, identityTranslations };
