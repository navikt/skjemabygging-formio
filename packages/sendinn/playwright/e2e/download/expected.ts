import { coverPageBody } from '@mocks/builders';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { downloadForm } from './forms/download';

const coverPagePdf = readFileSync(
  resolve(import.meta.dirname, '../../../../../mocks/server/endpoints/innsending-api/data/mini.pdf'),
);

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

export { coverPagePdf, expectedDescriptionCoverPage, expectedUnitCoverPage };
