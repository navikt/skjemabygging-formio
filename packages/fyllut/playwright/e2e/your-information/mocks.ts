import { defineSpecMocks, draft, prefillData } from '@mocks/builders';
import { yourInformationForm, yourInformationTranslations } from './form';

const form = yourInformationForm();

export default defineSpecMocks({
  forms: [{ form, translations: yourInformationTranslations() }],
  drafts: [
    draft(form, {
      innsendingsId: 'd2f41ebc-ba98-4fc5-a195-29b098bf50a7',
      submission: {
        data: {
          fornavn: 'John',
          etternavn: 'Doe',
          fornavn1: 'John',
          etternavn1: 'Cena',
        },
        selfDeclaration: true,
      },
    }),
  ],
  scenarios: {
    'empty-prefill': {
      'innsending.prefillData': { json: {} },
    },
    'usa-prefill': {
      'innsending.prefillData': {
        json: prefillData({
          sokerFornavn: 'John',
          sokerEtternavn: 'Doe',
          sokerIdentifikasjonsnummer: '06882549354',
          sokerAdresser: {
            bostedsadresse: {
              gyldigFraOgMed: '2023-05-31',
              coAdressenavn: 'Google San Francisco',
              adresse: 'The Landmark Building, 1 Market St',
              postnummer: '94105',
              bySted: 'San Francisco',
              regionDistriktOmraade: 'California',
              landkode: 'USA',
            },
            oppholdsadresser: [],
            kontaktadresser: [],
          },
        }),
      },
    },
  },
});
