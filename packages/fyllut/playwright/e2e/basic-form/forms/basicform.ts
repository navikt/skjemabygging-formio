import {
  alert,
  attachment,
  container,
  datePicker,
  firstName,
  form,
  formGroup,
  formIntroPageWithoutSelfDeclaration,
  formProperties,
  getMockTranslationsFromForm,
  htmlElement,
  monthPicker,
  nationalIdentityNumber,
  navSelect,
  panel,
  radio,
  surname,
  textField,
} from '@mocks/builders/form';

const identityChoiceKey = 'harDuNorskFodselsnummerEllerDNummer';

const basicForm = () =>
  form({
    title: 'Skjema for Cypress-testing',
    formNumber: 'CYPRESS-101',
    path: 'basicform',
    components: [
      panel({
        title: 'Veiledning',
        key: 'veiledning',
        components: [
          htmlElement({ key: 'veiledningstekst', content: 'Her skal det stå litt informasjon om søknaden' }),
        ],
      }),
      panel({
        title: 'Dine opplysninger',
        key: 'dineOpplysninger',
        components: [
          navSelect({
            key: 'oppgiTittel',
            label: 'Tittel',
            validate: { required: true },
            values: [
              { label: 'Herr', value: 'herr' },
              { label: 'Fru', value: 'fru' },
              { label: 'Frøken', value: 'froeken' },
            ],
          }),
          firstName({ key: 'fornavn', prefill: true, prefillKey: 'sokerFornavn', protectedApiKey: true }),
          surname({ key: 'etternavn', prefill: true, prefillKey: 'sokerEtternavn', protectedApiKey: true }),
          radio({
            key: identityChoiceKey,
            label: 'Har du norsk fødselsnummer eller D-nummer?',
            customConditional: `show = !data.fodselsnummerDNummerSoker || data.${identityChoiceKey}`,
            validate: { required: true },
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          nationalIdentityNumber({
            key: 'fodselsnummerDNummerSoker',
            label: 'Fødselsnummer / D-nummer',
            customConditional: `show = data.${identityChoiceKey} === "ja" || (data.fodselsnummerDNummerSoker && !data.${identityChoiceKey})`,
            prefill: true,
            prefillKey: 'sokerIdentifikasjonsnummer',
            protectedApiKey: true,
            mask: false,
            inputFormat: 'plain',
            inputMask: '',
            displayMask: '',
            truncateMultipleSpaces: false,
            validate: { required: true },
          }),
          datePicker({
            conditional: { show: true, when: identityChoiceKey, eq: 'nei' },
            key: 'fodselsdatoDdMmAaaaSoker',
            label: 'Fødselsdato (dd.mm.åååå)',
            validate: {
              custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
            },
          }),
          radio({
            conditional: { show: true, when: identityChoiceKey, eq: 'nei' },
            key: 'borDuINorge',
            label: 'Bor du i Norge?',
            values: [
              { label: 'Ja', value: 'ja' },
              { label: 'Nei', value: 'nei' },
            ],
          }),
          radio({
            conditional: { show: true, when: 'borDuINorge', eq: 'ja' },
            key: 'vegadresseEllerPostboksadresse',
            label: 'Er kontaktadressen en vegadresse eller postboksadresse?',
            values: [
              { label: 'Vegadresse', value: 'vegadresse' },
              { label: 'Postboksadresse', value: 'postboksadresse' },
            ],
          }),
          formGroup({
            conditional: { show: true, when: 'vegadresseEllerPostboksadresse', eq: 'vegadresse' },
            key: 'navSkjemagruppeVegadresse',
            label: 'Kontaktadresse',
            legend: 'Kontaktadresse',
            components: [
              container({
                hideLabel: true,
                key: 'norskVegadresse',
                label: 'Kontaktadresse',
                components: [
                  textField({ key: 'vegadresseSoker', label: 'Vegadresse' }),
                  textField({ key: 'postnrSoker', label: 'Postnummer' }),
                  textField({ key: 'poststedSoker', label: 'Poststed' }),
                ],
              }),
              datePicker({
                key: 'gyldigFraDatoDdMmAaaa1',
                label: 'Gyldig fra (dd.mm.åååå)',
                validate: {
                  custom: 'valid = instance.validateDatePickerV2(input, data, component, row);',
                },
              }),
            ],
          }),
          monthPicker({ key: 'velgMaaned', label: 'Velg måned' }),
          alert({
            key: 'eksempelOversettelse1',
            content: '<span>Eksempel</span> Oversettelse',
          }),
          alert({
            key: 'eksempelOversettelse2',
            content: '<span>Eksempel</span> <span>Oversettelse</span>',
          }),
        ],
      }),
      panel({
        title: 'Vedlegg',
        key: 'vedlegg',
        isAttachmentPanel: true,
        components: [attachment({ key: 'annenDokumentasjon', attachmentType: 'other', validate: { required: true } })],
      }),
    ],
    properties: formProperties({
      formNumber: 'CYPRESS-101',
      submissionTypes: ['PAPER', 'DIGITAL'],
    }),
    introPage: formIntroPageWithoutSelfDeclaration(),
  });

const basicFormTranslations = () => getMockTranslationsFromForm(basicForm());

export { basicForm, basicFormTranslations };
