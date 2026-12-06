import {
  alert,
  checkbox,
  dataGrid,
  form,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  panel,
  radio,
  textField,
} from '@mocks/builders/form';

const focusHandlingForm = () =>
  form({
    title: 'Test datagrid with conditional',
    formNumber: 'focushandling',
    path: 'focushandling',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [
          htmlElement({
            content: 'Her skal det stå en veiledningstekst for søknaden',
            key: 'veiledningstekst',
          }),
        ],
      }),
      panel({
        key: 'barnSomSoknadenGjelderFor',
        title: 'Barn som søknaden gjelder for',
        components: [
          dataGrid({
            addAnother: 'Legg til et barn til',
            key: 'opplysningerOmBarn',
            label: 'Opplysninger om barn',
            components: [
              textField({
                key: 'fornavn',
                label: 'Fornavn',
              }),
              radio({
                key: 'trengerBarnetBriller',
                label: 'Trenger barnet briller?',
                values: [
                  { label: 'Ja', value: 'ja' },
                  { label: 'Nei', value: 'nei' },
                ],
              }),
              alert({
                conditional: {
                  show: true,
                  when: 'opplysningerOmBarn.trengerBarnetBriller',
                  eq: 'ja',
                },
                content: 'Her vises en informasjonstekst.',
                customConditional: "show = (row.trengerBarnetBriller === 'ja');",
                key: 'alertstripe2',
              }),
            ],
          }),
        ],
      }),
      panel({
        key: 'levering',
        title: 'Levering',
        components: [
          dataGrid({
            addAnother: 'Legg til en pakke til',
            key: 'opplysningerOmPakke',
            label: 'Opplysninger om pakke',
            components: [
              textField({
                key: 'mottakersFornavn',
                label: 'Mottakers fornavn',
              }),
              alert({
                content: 'Fornavn er for langt og vil ikke vises i sin helhet.',
                customConditional: 'show = row.mottakersFornavn.length > 10',
                key: 'alertstripe3',
              }),
              radio({
                key: 'hvordanVilDuHaPakkenLevert',
                label: 'Hvordan vil du ha pakken levert?',
                values: [
                  { label: 'På døra', value: 'paDora' },
                  { label: 'I pakkeboks', value: 'iPakkeboks' },
                  { label: 'Post i butikk', value: 'postIButikk' },
                ],
              }),
              radio({
                conditional: {
                  show: true,
                  when: 'opplysningerOmPakke.hvordanVilDuHaPakkenLevert',
                  eq: 'paDora',
                },
                key: 'hvilkenTypeBoligBorDuI',
                label: 'Hvilken type bolig bor du i?',
                values: [
                  { label: 'Leilighet', value: 'leilighet' },
                  { label: 'Enebolig', value: 'enebolig' },
                  { label: 'Rekkehus', value: 'rekkehus' },
                  { label: 'Tomannsbolig', value: 'tomannsbolig' },
                ],
              }),
            ],
          }),
        ],
      }),
      panel({
        isAttachmentPanel: true,
        key: 'vedlegg',
        title: 'Vedlegg',
        components: [
          radio({
            description: 'Har du noen annen dokumentasjon du ønsker å legge ved?',
            key: 'annenDokumentasjon',
            label: 'Annen dokumentasjon',
            values: [
              { label: 'Nei, jeg har ingen ekstra dokumentasjon jeg vil legge ved.', value: 'nei' },
              { label: 'Ja, jeg legger det ved denne søknaden.', value: 'leggerVedNaa' },
              { label: 'Jeg ettersender dokumentasjonen senere.', value: 'ettersender' },
            ],
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'focushandling', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const focusHandlingTranslations = () => getMockTranslationsFromForm(focusHandlingForm());

const errorFocusForm = () =>
  form({
    title: 'Error focus navigation',
    formNumber: 'focushandlingerrorfocus',
    path: 'focushandlingerrorfocus',
    properties: formProperties({ formNumber: 'focushandlingerrorfocus', submissionTypes: ['PAPER'] }),
    components: [
      panel({
        key: 'answers',
        title: 'Answers',
        components: [
          textField({ key: 'answer', label: 'Answer' }),
          radio({
            key: 'choice',
            label: 'Choice',
            values: [
              { label: 'First choice', value: 'first' },
              { label: 'Second choice', value: 'second' },
            ],
          }),
          checkbox({ key: 'showDetails', label: 'Show details', validate: { required: false } }),
          textField({
            key: 'details',
            label: 'Details',
            validate: { required: false },
            conditional: { when: 'showDetails', eq: 'true', show: true },
          }),
        ],
      }),
      panel({
        key: 'followup',
        title: 'Follow-up',
        components: [textField({ key: 'followupAnswer', label: 'Additional answer', validate: { required: false } })],
      }),
    ],
  });

const errorFocusTranslations = () => getMockTranslationsFromForm(errorFocusForm());

export { errorFocusForm, errorFocusTranslations, focusHandlingForm, focusHandlingTranslations };
