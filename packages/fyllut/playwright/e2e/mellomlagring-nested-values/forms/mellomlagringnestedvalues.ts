import {
  container,
  countrySelect,
  currency,
  dataGrid,
  form,
  getMockTranslationsFromForm,
  panel,
  radio,
  selectBoxes,
  textArea,
  textField,
} from '@mocks/builders/form';

const mellomlagringNestedValuesForm = () =>
  form({
    title: 'Mellomlagring nested values',
    formNumber: 'NAV 02-08.05',
    path: 'mellomlagringnestedvalues',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [textField({ key: 'fornavnSoker', label: 'Fornavn' })],
      }),
      panel({
        key: 'skatteforholdOgInntekt',
        title: 'Skatteforhold og inntekt',
        components: [
          radio({
            key: 'betalerDuSkattTilNorge',
            label: 'Betaler du skatt til Norge?',
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          selectBoxes({
            key: 'hvilkenVirksomhetFarDuInntektenFra',
            label: 'Hvilken virksomhet får du inntekten fra?',
            values: [
              { label: 'Norsk virksomhet', value: 'norskVirksomhet' },
              { label: 'Utenlandsk virksomhet', value: 'utenlandskVirksomhet' },
            ],
          }),
          container({
            conditional: { show: true, when: 'hvilkenVirksomhetFarDuInntektenFra', eq: 'norskVirksomhet' },
            key: 'norskVirksomhet',
            label: 'Norsk virksomhet',
            components: [
              selectBoxes({
                key: 'hvaMottarDu',
                label: 'Hva mottar du?',
                values: [
                  { label: 'Lønn', value: 'lonn' },
                  { label: 'Stipend', value: 'stipend' },
                ],
              }),
              container({
                conditional: { show: true, when: 'norskVirksomhet.hvaMottarDu', eq: 'lonn' },
                key: 'lonn',
                label: 'Lønn, norsk virksomhet',
                components: [
                  currency({ key: 'angiSum', label: 'Angi sum' }),
                  radio({
                    key: 'mottarDuUtenlandstillegg',
                    label: 'Mottar du utenlandstillegg?',
                    values: [
                      { label: 'Ja', value: 'ja' },
                      { label: 'Nei', value: 'nei' },
                    ],
                  }),
                  radio({
                    key: 'mottarDuNaturalytelser',
                    label: 'Mottar du naturalytelser?',
                    values: [
                      { label: 'Ja', value: 'ja' },
                      { label: 'Nei', value: 'nei' },
                    ],
                  }),
                ],
              }),
              container({
                conditional: { show: true, when: 'norskVirksomhet.hvaMottarDu', eq: 'stipend' },
                key: 'stipend',
                label: 'Stipend, norsk virksomhet',
                components: [
                  textField({ key: 'hvemUtbetalerStipendet', label: 'Hvem utbetaler stipendet?' }),
                  currency({ key: 'angiSum', label: 'Angi sum' }),
                ],
              }),
            ],
          }),
          container({
            conditional: { show: true, when: 'hvilkenVirksomhetFarDuInntektenFra', eq: 'utenlandskVirksomhet' },
            key: 'utenlandskVirksomhet1',
            label: 'Utenlandsk virksomhet',
            components: [
              selectBoxes({
                key: 'hvaMottarDu1',
                label: 'Hva mottar du?',
                values: [
                  { label: 'Lønn', value: 'lonn' },
                  { label: 'Stipend', value: 'stipend' },
                ],
              }),
              container({
                conditional: { show: true, when: 'utenlandskVirksomhet1.hvaMottarDu1', eq: 'lonn' },
                key: 'lonn',
                label: 'Lønn, utenlandsk virksomhet',
                components: [
                  currency({ key: 'angiSum', label: 'Angi sum' }),
                  radio({
                    key: 'mottarDuUtenlandstillegg',
                    label: 'Mottar du utenlandstillegg?',
                    values: [
                      { label: 'Ja', value: 'ja' },
                      { label: 'Nei', value: 'nei' },
                    ],
                  }),
                  radio({
                    key: 'mottarDuNaturalytelser',
                    label: 'Mottar du naturalytelser?',
                    values: [
                      { label: 'Ja', value: 'ja' },
                      { label: 'Nei', value: 'nei' },
                    ],
                  }),
                ],
              }),
              container({
                conditional: { show: true, when: 'utenlandskVirksomhet1.hvaMottarDu1', eq: 'stipend' },
                key: 'stipend',
                label: 'Stipend, utenlandsk virksomhet',
                components: [
                  textField({ key: 'hvemUtbetalerStipendet', label: 'Hvem utbetaler stipendet?' }),
                  currency({ key: 'angiSum', label: 'Angi sum' }),
                ],
              }),
            ],
          }),
          radio({
            key: 'mottarDuITilleggPensjonOffentligeEllerPrivate',
            label: 'Mottar du pensjon (offentlig eller privat)?',
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          dataGrid({
            addAnother: 'Legg til pensjon',
            conditional: { show: true, when: 'mottarDuITilleggPensjonOffentligeEllerPrivate', eq: 'ja' },
            key: 'pensjonFraUtlandet',
            label: 'Pensjon fra utlandet',
            components: [
              countrySelect({ key: 'landDuMottarPensjonFra', label: 'Land du mottar pensjon fra' }),
              currency({ key: 'pensjon', label: 'Pensjon' }),
            ],
          }),
          radio({
            key: 'harDuAndreArbeidsinntekter',
            label: 'Har du andre arbeidsinntekter?',
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          container({
            conditional: { show: true, when: 'harDuAndreArbeidsinntekter', eq: 'ja' },
            key: 'andreArbeidsinntekter',
            label: 'Andre arbeidsinntekter',
            components: [textArea({ key: 'beskrivelseAvInntekt', label: 'Beskriv de andre arbeidsinntektene' })],
          }),
        ],
      }),
    ],
  });

const mellomlagringNestedValuesTranslations = () => getMockTranslationsFromForm(mellomlagringNestedValuesForm());

export { mellomlagringNestedValuesForm, mellomlagringNestedValuesTranslations };
