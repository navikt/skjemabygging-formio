import { coverPageBody } from '@mocks/builders';
import { acceptanceForm, acceptanceNynorskForm, acceptanceRecipientForm } from './forms/acceptance';

const identifiedUser = { brukerId: '03876399856', brukerType: 'PERSON' } as const;

const expectedNynorskCoverPage = coverPageBody(acceptanceNynorskForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'NN',
  overskriftstittel: 'Ettersending til NAV test Sendinn acceptance (nn)',
  arkivtittel: 'Ettersending til NAV test Sendinn acceptance (nn)',
  vedleggsliste: ['Evidence document'],
  dokumentlisteFoersteside: ['Evidence document (nn)'],
  netsPostboks: '1400',
});

const expectedIdentifiedCoverPage = coverPageBody(acceptanceForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'EN',
  overskriftstittel: 'Additional documentation for NAV test Sendinn acceptance (en)',
  arkivtittel: 'Ettersending til NAV test Sendinn acceptance (en)',
  vedleggsliste: ['Evidence document', 'Additional  evidence..............................'],
  dokumentlisteFoersteside: ['Evidence document (en)', 'Additional  evidence..............................'],
  bruker: identifiedUser,
  netsPostboks: '1400',
});

const expectedUnidentifiedCoverPage = coverPageBody(acceptanceForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'NB',
  overskriftstittel: 'Ettersending til NAV test Sendinn acceptance',
  arkivtittel: 'Ettersending til NAV test Sendinn acceptance',
  vedleggsliste: ['Evidence document'],
  dokumentlisteFoersteside: ['Evidence document'],
  ukjentBrukerPersoninfo: 'Alex Example, Example street 1, 0123 Oslo, Norge',
  enhetsnummer: '0202',
  netsPostboks: '1400',
});

// A contact unit left in the submission would route to 0202, so this body proves the inactive answers are gone.
const expectedSwitchedIdentifiedCoverPage = coverPageBody(acceptanceForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'NB',
  overskriftstittel: 'Ettersending til NAV test Sendinn acceptance',
  arkivtittel: 'Ettersending til NAV test Sendinn acceptance',
  vedleggsliste: ['Evidence document'],
  dokumentlisteFoersteside: ['Evidence document'],
  bruker: identifiedUser,
  netsPostboks: '1400',
});

const expectedRecipientCoverPage = coverPageBody(acceptanceRecipientForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'NB',
  overskriftstittel: 'Ettersending til NAV test Sendinn acceptance',
  arkivtittel: 'Ettersending til NAV test Sendinn acceptance',
  vedleggsliste: ['Evidence document'],
  dokumentlisteFoersteside: ['Evidence document'],
  bruker: identifiedUser,
  adresse: {
    adresselinje1: 'Nav Familie- og pensjonsytelser',
    adresselinje2: 'Postboks 6600 Etterstad',
    postnummer: '0607',
    poststed: 'Oslo',
  },
});

export {
  expectedIdentifiedCoverPage,
  expectedNynorskCoverPage,
  expectedRecipientCoverPage,
  expectedSwitchedIdentifiedCoverPage,
  expectedUnidentifiedCoverPage,
};
