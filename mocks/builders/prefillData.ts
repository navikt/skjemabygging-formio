import type { Address, PrefillData, SendInnMaalgruppe } from '@navikt/skjemadigitalisering-shared-domain';

/** innsending-api sends addresses without `land`. The frontend adds it from `landkode`. */
type PrefillAddressResponse = Omit<Address, 'land'>;

/** The prefill data innsending-api returns for the logged-in user. */
type MockPrefillData = PrefillData & {
  sokerAdresser?: {
    bostedsadresse?: PrefillAddressResponse;
    oppholdsadresser?: PrefillAddressResponse[];
    kontaktadresser?: PrefillAddressResponse[];
  };
  sokerMaalgruppe?: SendInnMaalgruppe;
};

/** Prefill data for a synthetic person. Pass the values a test checks, so they are visible in its mocks.ts. */
const prefillData = (overrides: MockPrefillData = {}): MockPrefillData => ({
  sokerFornavn: 'Ola',
  sokerEtternavn: 'Nordmann',
  sokerIdentifikasjonsnummer: '08842748500',
  sokerMaalgruppe: {
    gyldighetsperiode: { fom: '2024-01-01', tom: '2024-05-13' },
    maalgruppetype: 'ARBSOKERE',
    maalgruppenavn: 'Arbeidssøker',
  },
  sokerAdresser: {
    bostedsadresse: {
      gyldigFraOgMed: '2023-05-31',
      adresse: 'Testveien 1C',
      postnummer: '1234',
      bySted: 'Plassen',
      landkode: 'NOR',
    },
    oppholdsadresser: [],
    kontaktadresser: [],
  },
  ...overrides,
});

export { prefillData };
export type { MockPrefillData };
