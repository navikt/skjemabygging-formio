import { coverPageBody } from '@mocks/builders';
import { organizationNumberCoverPageForm } from './forms/coverpageorganizationnumber';
import { personCoverPageForm } from './forms/coverpageperson';
import { unknownPersonCoverPageForm } from './forms/coverpageunknownperson';

const expectedPersonCoverPage = coverPageBody(personCoverPageForm(), {
  bruker: { brukerId: '20905995783', brukerType: 'PERSON' },
  foerstesidetype: 'SKJEMA',
  spraakkode: 'NB',
  overskriftstittel: 'coverpageperson Cover page person test form',
  arkivtittel: 'coverpageperson Cover page person test form',
  vedleggsliste: [],
  dokumentlisteFoersteside: ['coverpageperson Cover page person test form'],
  netsPostboks: '1400',
});

const expectedOrganizationCoverPage = coverPageBody(organizationNumberCoverPageForm(), {
  bruker: { brukerId: '889640782', brukerType: 'ORGANISASJON' },
  foerstesidetype: 'SKJEMA',
  spraakkode: 'NB',
  overskriftstittel: 'coverpageorganizationnumber Cover page organization number test form',
  arkivtittel: 'coverpageorganizationnumber Cover page organization number test form',
  vedleggsliste: [],
  dokumentlisteFoersteside: ['coverpageorganizationnumber Cover page organization number test form'],
  netsPostboks: '1400',
});

const expectedUnknownPersonCoverPage = coverPageBody(unknownPersonCoverPageForm(), {
  ukjentBrukerPersoninfo: 'Ola Nordmann, Testveien 1, 1234 Plassen, Norge',
  foerstesidetype: 'SKJEMA',
  spraakkode: 'NB',
  overskriftstittel: 'coverpageunknownperson Cover page unknown person test form',
  arkivtittel: 'coverpageunknownperson Cover page unknown person test form',
  vedleggsliste: [],
  dokumentlisteFoersteside: ['coverpageunknownperson Cover page unknown person test form'],
  netsPostboks: '1400',
});

export { expectedOrganizationCoverPage, expectedPersonCoverPage, expectedUnknownPersonCoverPage };
