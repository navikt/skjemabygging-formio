import { form, getMockTranslationsFromForm, nationalIdentityNumber, panel } from '@mocks/builders/form';

const nationalIdentityNumberForm = () => {
  const formNumber = 'nationalidentitynumber';

  return form({
    title: 'NationalIdentityNumber component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          nationalIdentityNumber(),
          nationalIdentityNumber({
            label: 'Fødselsnummer med beskrivelse',
            description: '<p>Beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
            additionalDescriptionText: '<p>Utvidet beskrivelse</p>',
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [nationalIdentityNumber({ label: 'Fødselsnummer påkrevd' })],
      }),
    ],
  });
};

const nationalIdentityNumberTranslations = () => getMockTranslationsFromForm(nationalIdentityNumberForm());

export { nationalIdentityNumberForm, nationalIdentityNumberTranslations };
