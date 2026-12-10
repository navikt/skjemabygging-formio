import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { type EndpointGroup, json } from '../endpoint';

// A real PDF, so a test can compare the bytes the browser downloads.
const coverPagePdf = readFileSync(resolve(__dirname, '../innsending-api/data/mini.pdf')).toString('base64');

const pdfEndpoints = {
  'familiePdf.createPdf': { method: 'post', path: '/api/pdf/v3/opprett-pdf', respond: json({ content: 'pdf' }) },
  'proxy.foersteside': {
    method: 'post',
    path: '/skjemabygging-proxy/foersteside',
    respond: json({ foersteside: coverPagePdf, loepenummer: '0001' }),
  },
} satisfies EndpointGroup;

export { pdfEndpoints };
