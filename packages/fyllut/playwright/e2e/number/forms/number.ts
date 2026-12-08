import { dataGrid, form, getMockTranslationsFromForm, number, panel } from '@mocks/builders/form';

const numberForm = () => {
  const formNumber = 'number';

  return form({
    title: 'Number component test form',
    formNumber,
    path: formNumber,
    components: [
      panel({
        key: 'visning',
        title: 'Visning',
        components: [
          number({
            key: 'tall',
            label: 'Tall',
          }),
          number({
            key: 'tallMedBeskrivelse',
            label: 'Tall med beskrivelse',
            description: '<p>Dette er en beskrivelse</p>',
            additionalDescriptionText: '<p>Dette er utvidet beskrivelse</p>',
            additionalDescriptionLabel: 'mer',
          }),
          number({
            key: 'desimaltall',
            label: 'Desimaltall',
            inputType: 'decimal',
          }),
          {
            ...number({ key: 'tallUtenInputType', label: 'Tall uten inputType', validate: { required: false } }),
            inputType: undefined,
          },
        ],
      }),
      panel({
        key: 'data',
        title: 'Data',
        components: [
          number({
            key: 'tallA',
            label: 'Tall A',
          }),
          number({
            key: 'tallB',
            label: 'Tall B',
          }),
          number({
            key: 'kalkulertSum',
            label: 'Kalkulert sum',
            calculateValue: "value = (data.tallA + data.tallB) || ''",
            readOnly: true,
          }),
          number({
            key: 'desimalA',
            label: 'Desimal A',
            inputType: 'decimal',
            validate: { required: false },
          }),
          number({
            key: 'desimalB',
            label: 'Desimal B',
            inputType: 'decimal',
            validate: { required: false },
          }),
          number({
            key: 'kalkulertKvotient',
            label: 'Kalkulert kvotient',
            inputType: 'decimal',
            calculateValue: "value = (data.desimalB > 0 && (data.desimalA / data.desimalB)) || ''",
            readOnly: true,
          }),
          dataGrid({
            key: 'datagrid',
            label: 'Datagrid',
            validate: { required: false },
            components: [
              number({
                key: 'tallGrid',
                label: 'Desimalgrid',
                inputType: 'decimal',
                validate: { required: false },
              }),
            ],
          }),
        ],
      }),
      panel({
        key: 'validering',
        title: 'Validering',
        components: [
          number({
            key: 'tallPakrevd',
            label: 'Tall påkrevd',
          }),
          number({
            key: 'tallIkkePakrevd',
            label: 'Tall ikke påkrevd',
            validate: { required: false },
          }),
          number({
            key: 'tallMinOgMax',
            label: 'Tall min og max',
            validate: { required: false, min: 0, max: 100 },
          }),
          number({
            key: 'desimaltallValidering',
            label: 'Desimaltall validering',
            inputType: 'decimal',
            validate: { required: false },
          }),
        ],
      }),
    ],
  });
};

const numberTranslations = () => getMockTranslationsFromForm(numberForm());

export { numberForm, numberTranslations };
