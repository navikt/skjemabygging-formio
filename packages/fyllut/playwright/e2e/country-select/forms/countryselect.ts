import { countrySelect, form, getMockTranslationsFromForm, panel } from '@mocks/builders/form';

const countrySelectForm = () => {
  const formNumber = 'countryselect';

  return form({
    title: 'CountrySelect component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        title: 'Visning',
        components: [
          countrySelect({
            label: 'Velg land',
          }),
          countrySelect({
            label: 'Velg land med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
          }),
          countrySelect({
            label: 'Velg land uten Norge',
            ignoreNorway: true,
          }),
        ],
      }),
      panel({
        title: 'Validering',
        components: [
          countrySelect({
            label: 'Land påkrevd',
          }),
          countrySelect({
            label: 'Land ikke påkrevd',
            validate: { required: false },
          }),
        ],
      }),
    ],
  });
};

const countrySelectTranslations = () => getMockTranslationsFromForm(countrySelectForm());

export { countrySelectForm, countrySelectTranslations };
