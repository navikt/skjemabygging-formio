import { coverPageBody } from '@mocks/builders';
import { staticPdfForm } from './forms/pdfstatic';

const expectedEttersendingCoverPage = (brukerId: string) =>
  coverPageBody(staticPdfForm(), {
    foerstesidetype: 'ETTERSENDELSE',
    bruker: { brukerId, brukerType: 'PERSON' },
    spraakkode: 'NB',
    overskriftstittel: 'Ettersending til pdfstatic Static PDF',
    arkivtittel: 'Ettersending til pdfstatic Static PDF',
    vedleggsliste: ['Vedlegg 1'],
    dokumentlisteFoersteside: ['Vedlegg 1'],
    netsPostboks: '1400',
  });

export { expectedEttersendingCoverPage };
