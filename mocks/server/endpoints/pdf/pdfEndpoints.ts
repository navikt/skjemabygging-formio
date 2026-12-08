import { type EndpointGroup, json } from '../endpoint';

const pdfEndpoints = {
  'familiePdf.createPdf': { method: 'post', path: '/api/pdf/v3/opprett-pdf', respond: json({ content: 'pdf' }) },
  'proxy.foersteside': {
    method: 'post',
    path: '/skjemabygging-proxy/foersteside',
    respond: json({ foersteside: 'Zm9yc3Rlc2lkZWJvZHk=', loepenummer: '0001' }),
  },
} satisfies EndpointGroup;

export { pdfEndpoints };
