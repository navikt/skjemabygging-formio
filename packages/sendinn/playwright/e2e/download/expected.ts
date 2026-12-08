import { coverPageBody } from '@mocks/builders';
import { downloadForm } from './forms/download';

const expectedUnitCoverPage = coverPageBody(downloadForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'EN',
  overskriftstittel: 'Additional documentation for NAV test Sendinn download (en)',
  arkivtittel: 'Ettersending til NAV test Sendinn download (en)',
  vedleggsliste: ['Evidence document'],
  dokumentlisteFoersteside: ['Evidence document (en)'],
  enhetsnummer: '0101',
  netsPostboks: '1400',
});

const expectedDescriptionCoverPage = coverPageBody(downloadForm(), {
  foerstesidetype: 'ETTERSENDELSE',
  spraakkode: 'NB',
  overskriftstittel: 'Ettersending til NAV test Sendinn download',
  arkivtittel: 'Ettersending til NAV test Sendinn download',
  vedleggsliste: ['Additional evidence'],
  dokumentlisteFoersteside: ['Additional evidence'],
  netsPostboks: '1400',
});

export { expectedDescriptionCoverPage, expectedUnitCoverPage };
