import {
  address,
  addressValidity,
  alert,
  container,
  firstName,
  identity,
  panel,
  surname,
  textField,
} from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const yourInformationDeprecatedForm = () =>
  form({
    title: 'Test dine opplysninger',
    formNumber: 'yourinformation',
    path: 'yourinformation',
    components: [
      panel({
        key: 'dineOpplysninger',
        title: 'Dine opplysninger',
        buttonSettings: {
          previous: true,
          cancel: true,
          next: true,
        },
        components: [
          container({
            key: 'dineOpplysninger',
            label: 'Dine opplysninger',
            components: [
              firstName({
                key: 'fornavn',
                label: 'Fornavn',
                prefill: true,
                prefillKey: 'sokerFornavn',
                protectedApiKey: true,
                validate: { required: true },
              }),
              surname({
                key: 'etternavn',
                label: 'Etternavn',
                prefill: true,
                prefillKey: 'sokerEtternavn',
                protectedApiKey: true,
                validate: { required: true },
              }),
              identity({
                key: 'identitet',
                label: 'Identitet',
                prefill: true,
              }),
              {
                ...address({
                  customConditional:
                    'show = row.identitet.harDuFodselsnummer === "nei" || (row.identitet.identitetsnummer && !row.identitet.harDuFodselsnummer)',
                  key: 'adresse',
                  label: 'Adresse',
                  prefill: true,
                  prefillKey: 'sokerAdresser',
                  protectedApiKey: true,
                  validate: { required: true },
                }),
                addressType: undefined,
              },
              addressValidity({
                customConditional:
                  'show = row.adresse.borDuINorge === "nei" || (row.adresse.borDuINorge === "ja" && row.adresse.vegadresseEllerPostboksadresse)',
                key: 'adresseVarighet',
                label: 'Adresse varighet',
                protectedApiKey: true,
                validate: { required: true },
              }),
              alert({
                content:
                  '<p>Nav sender svar på søknad og annen kommunikasjon til din folkeregistrerte adresse. Du kan <a href="https://www.skatteetaten.no/person/folkeregister/flytte/endre-postadresse/" target="_blank" rel="noopener noreferrer">sjekke og endre din folkeregistrerte adresse på skatteetatens nettsider (åpnes i ny fane)</a>.</p>',
                customConditional: 'show = row.identitet.harDuFodselsnummer === "ja"',
                key: 'alertstripe',
              }),
              alert({
                content:
                  '<p>Adressen er hentet fra Folkeregisteret. Du kan <a href="https://www.skatteetaten.no/person/folkeregister/flytte/endre-postadresse/" target="_blank" rel="noopener noreferrer"> endre adressen på Skatteetatens nettsider (åpnes i ny fane)</a>.</p>',
                customConditional: 'show = row.identitet.identitetsnummer && !row.identitet.harDuFodselsnummer',
                key: 'alertstripePrefill',
              }),
            ],
          }),
        ],
      }),
      panel({
        key: 'navn',
        title: 'Navn',
        buttonSettings: {
          previous: true,
          cancel: true,
          next: true,
        },
        components: [
          textField({
            autocomplete: 'given-name',
            key: 'fornavn1',
            label: 'Fornavn',
            prefillKey: 'sokerFornavn',
            validate: { required: true },
          }),
          textField({
            autocomplete: 'family-name',
            key: 'etternavn1',
            label: 'Etternavn',
            prefillKey: 'sokerEtternavn',
            validate: { required: true },
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'yourinformation', submissionTypes: ['PAPER', 'DIGITAL'] }),
  });

const yourInformationDeprecatedTranslations = () => getMockTranslationsFromForm(yourInformationDeprecatedForm());

export { yourInformationDeprecatedForm, yourInformationDeprecatedTranslations };
