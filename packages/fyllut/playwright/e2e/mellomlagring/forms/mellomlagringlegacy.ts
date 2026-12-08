import {
  attachment,
  countrySelect,
  form,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  nationalIdentityNumber,
  panel,
  radio,
  selectBoxes,
  textField,
} from '@mocks/builders/form';

const mellomlagringLegacyForm = () =>
  form({
    title: 'Inntektsopplysninger for selvstendig næringsdrivende og/eller frilansere som skal ha sykepenger',
    formNumber: 'NAV 08-35.01',
    path: 'mellomlagringlegacy',
    components: [
      panel({
        key: 'veiledning',
        title: 'Veiledning',
        components: [htmlElement({ key: 'veiledningstekst', content: 'Dette skjemaet gjelder sykepenger.' })],
      }),
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        components: [
          textField({ key: 'fornavnSoker', label: 'Fornavn', validate: { required: true } }),
          textField({ key: 'etternavnSoker', label: 'Etternavn', validate: { required: true } }),
          radio({
            key: 'harDuNorskFodselsnummerEllerDNummer',
            label: 'Har du norsk fødselsnummer eller D-nummer?',
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          nationalIdentityNumber({
            key: 'fodselsnummerDNummerSoker',
            label: 'Fødselsnummer / D-nummer',
            conditional: { show: true, when: 'harDuNorskFodselsnummerEllerDNummer', eq: 'ja' },
          }),
        ],
      }),
      panel({
        key: 'virksomhet',
        title: 'Virksomhet',
        components: [
          selectBoxes({
            key: 'hvaSlagsVirksomhetDriverDu',
            label: 'Hva slags virksomhet driver du?',
            values: [
              { label: 'Selvstendig næringsdrivende', value: 'selvstendigNaeringsdrivende' },
              { label: 'Frilanser', value: 'frilanser' },
            ],
          }),
          countrySelect({ key: 'landvelger', label: 'Land' }),
        ],
      }),
      panel({
        key: 'vedlegg',
        title: 'Vedlegg',
        isAttachmentPanel: true,
        components: [
          attachment({
            id: 'eiaivlp',
            navId: 'eiaivlp',
            key: 'personinntektsskjema',
            label: 'Personinntektsskjema',
            validate: { required: true },
            properties: { vedleggskode: 'P1', vedleggstittel: 'Personinntektsskjema' },
          }),
          attachment({
            id: 'ec09wv',
            navId: 'ec09wv',
            key: 'annenDokumentasjon',
            attachmentType: 'other',
            label: 'Annen dokumentasjon',
            validate: { required: true },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'NAV 08-35.01', subjectOfSubmission: 'SYK' }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const mellomlagringLegacyTranslations = () => getMockTranslationsFromForm(mellomlagringLegacyForm());

export { mellomlagringLegacyForm, mellomlagringLegacyTranslations };
