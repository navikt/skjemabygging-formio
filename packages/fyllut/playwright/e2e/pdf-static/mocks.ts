import { coverPageBody, defineSpecMocks } from '@mocks/builders';
import { staticPdfForm, staticPdfTranslations } from './form';

const form = staticPdfForm();

export default defineSpecMocks({
  forms: [{ form, translations: staticPdfTranslations() }],
  scenarios: {
    ettersending: {
      'proxy.foersteside': {
        expectBody: {
          body: coverPageBody(form, {
            foerstesidetype: 'ETTERSENDELSE',
            bruker: { brukerId: '22015614475', brukerType: 'PERSON' },
            spraakkode: 'NB',
            overskriftstittel: 'Ettersending til pdfstatic Static PDF',
            arkivtittel: 'Ettersending til pdfstatic Static PDF',
            vedleggsliste: ['Vedlegg 1'],
            dokumentlisteFoersteside: ['Vedlegg 1'],
            netsPostboks: '1400',
          }),
        },
      },
    },
  },
});
