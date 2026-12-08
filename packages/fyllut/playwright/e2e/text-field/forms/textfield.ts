import { form, getMockTranslationsFromForm, panel, textField } from '@mocks/builders/form';

const textFieldForm = () => {
  const formNumber = 'textfield';

  return form({
    title: 'TextField component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [
          textField({
            key: 'tekstfelt',
            label: 'Tekstfelt',
          }),
          textField({
            key: 'tekstfeltMedBeskrivelse',
            label: 'Tekstfelt med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
          textField({
            key: 'tekstfeltMedEgenskaper',
            label: 'Tekstfelt med egenskaper',
            autocomplete: 'name',
            spellCheck: true,
          }),
        ],
      }),
      panel({
        key: 'data',
        title: 'Data',
        components: [
          textField({
            key: 'textFielda',
            label: 'Tekstfelt A',
          }),
          textField({
            key: 'textFieldb',
            label: 'Tekstfelt B',
          }),
          textField({
            key: 'textFieldab',
            label: 'Tekstfelt A+B',
            calculateValue: "value = (row.textFielda ?? '') + (row.textFieldb ?? '')",
          }),
        ],
      }),
      panel({
        key: 'validering',
        title: 'Validering',
        components: [
          textField({
            key: 'tekstfeltPakrevd',
            label: 'Tekstfelt påkrevd',
            validate: { required: true },
          }),
          textField({
            key: 'tekstfeltIkkePakrevd',
            label: 'Tekstfelt ikke påkrevd',
            validate: { required: false },
          }),
          textField({
            key: 'tekstfeltKunSiffer',
            label: 'Tekstfelt kun siffer',
            validate: { digitsOnly: true },
          }),
          textField({
            key: 'tekstfeltMinOgMaxLengde',
            label: 'Tekstfelt min og max lengde',
            validate: { minLength: 3, maxLength: 6 },
          }),
        ],
      }),
    ],
  });
};

const textFieldTranslations = () => getMockTranslationsFromForm(textFieldForm());

export { textFieldForm, textFieldTranslations };
