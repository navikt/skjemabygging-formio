import { coverPageBody } from '@mocks/builders';
import { userTypeSettingsForm } from './forms/usertypesettings';

const expectedUnitCoverPage = coverPageBody(userTypeSettingsForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'EN',
  overskriftstittel: 'Additional documentation for NAV test Sendinn user type settings (en)',
  arkivtittel: 'Ettersending til NAV test Sendinn user type settings (en)',
  vedleggsliste: ['Evidence document'],
  dokumentlisteFoersteside: ['Evidence document (en)'],
  enhetsnummer: '0101',
  netsPostboks: '1400',
});

const expectedDescriptionCoverPage = coverPageBody(userTypeSettingsForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'NB',
  overskriftstittel: 'Ettersending til NAV test Sendinn user type settings',
  arkivtittel: 'Ettersending til NAV test Sendinn user type settings',
  vedleggsliste: ['Additional evidence'],
  dokumentlisteFoersteside: ['Additional evidence'],
  netsPostboks: '1400',
});

export { expectedDescriptionCoverPage, expectedUnitCoverPage };
