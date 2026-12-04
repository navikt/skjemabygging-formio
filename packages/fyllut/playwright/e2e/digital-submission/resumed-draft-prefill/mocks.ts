import { defineSpecMocks, draft, prefillData } from '@mocks/builders';
import { resumedDraftPrefillForm, resumedDraftPrefillTranslations } from './form';

const form = resumedDraftPrefillForm();
const prefillIdentityNumber = '08842748500';

export default defineSpecMocks({
  forms: [{ form, translations: resumedDraftPrefillTranslations() }],
  drafts: [
    // Only an identity number, which differs from the prefill, so the test sees the prefill replace it.
    draft(form, {
      innsendingsId: '8e1d4b7a-2422-4c3e-b6f0-1a9e5d2c7f30',
      submission: {
        data: { dineOpplysninger: { identitet: { identitetsnummer: '12345678911' } } },
        selfDeclaration: true,
      },
    }),
    draft(form, {
      innsendingsId: '5c6a0f3e-2422-4f6b-9a51-7d3c2e8b1f42',
      submission: {
        data: {
          dineOpplysninger: {
            fornavn: 'Ola',
            etternavn: 'Nordmann',
            identitet: { identitetsnummer: prefillIdentityNumber },
            adresse: {
              gyldigFraOgMed: '2023-05-31',
              adresse: 'Testveien 1C',
              postnummer: '1234',
              bySted: 'Plassen',
              landkode: 'NOR',
              land: { label: 'Norge', value: 'NO' },
            },
          },
          fornavn1: 'Ola',
          etternavn1: 'Nordmann',
        },
        selfDeclaration: true,
      },
    }),
  ],
  scenarios: {
    'current-prefill': {
      'innsending.prefillData': {
        json: prefillData({
          sokerFornavn: 'Ola',
          sokerEtternavn: 'Nordmann',
          sokerIdentifikasjonsnummer: prefillIdentityNumber,
          sokerAdresser: {
            bostedsadresse: {
              gyldigFraOgMed: '2023-05-31',
              adresse: 'Testveien 1C',
              postnummer: '1234',
              bySted: 'Plassen',
              landkode: 'NOR',
            },
          },
        }),
      },
    },
    'prefill-fails': {
      'innsending.prefillData': { status: 400, json: { message: 'Ugyldig forespørsel' } },
    },
  },
});
