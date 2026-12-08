import { accountNumber, currencySelect, iban, number, panel, row } from '../../../../builders/form/components';
import form from '../../../../builders/form/form/form';
import formProperties from '../../../../builders/form/form/formProperties';
import { getMockTranslationsFromForm } from '../../../../builders/form/shared/utils';

const currencyAndAccountForm = () =>
  form({
    title: 'Cypress penger og konto',
    formNumber: 'pengerogkonto',
    path: 'pengerogkonto',
    components: [
      panel({
        key: 'penger',
        title: 'Penger og konto',
        components: [
          accountNumber({
            key: 'kontoNummer',
            label: 'Kontonummer',
            validate: {
              custom: 'valid = instance.validateAccountNumber(input)',
            },
          }),
          iban({
            key: 'iban',
            label: 'IBAN',
            validate: {
              custom: 'valid = instance.validateIban(input);',
            },
          }),
          row({
            key: 'angiValutaOgBelop',
            label: 'Angi valuta og beløp',
            components: [
              currencySelect({
                key: 'valutavelger',
                label: 'Velg valuta',
                widthPercent: 50,
              }),
              number({
                key: 'belop1',
                label: 'Beløp',
                widthPercent: 50,
              }),
            ],
          }),
        ],
      }),
    ],
    properties: formProperties({ formNumber: 'pengerogkonto', submissionTypes: ['PAPER'] }),
  });

const currencyAndAccountTranslations = () => getMockTranslationsFromForm(currencyAndAccountForm());

export { currencyAndAccountForm, currencyAndAccountTranslations };
