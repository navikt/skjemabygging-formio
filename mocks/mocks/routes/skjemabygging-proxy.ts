import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import tc08a from '../data/test-cases/tc08a-cover-page-body.json';
import tc08b from '../data/test-cases/tc08b-cover-page-body.json';
import tc08c from '../data/test-cases/tc08c-static-pdf-ettersending-cover-page-body.json';
import tc08d from '../data/test-cases/tc08d-cover-page-body.json';
import tc08e from '../data/test-cases/tc08e-sendinn-cover-page-body.json';
import tc08f from '../data/test-cases/tc08f-sendinn-description-cover-page-body.json';
import tc08g from '../data/test-cases/tc08g-sendinn-identified-cover-page-body.json';
import tc08h from '../data/test-cases/tc08h-sendinn-unidentified-cover-page-body.json';
import tc08i from '../data/test-cases/tc08i-sendinn-nynorsk-cover-page-body.json';
import tc08j from '../data/test-cases/tc08j-sendinn-switched-identified-cover-page-body.json';
import tc08k from '../data/test-cases/tc08k-sendinn-recipient-cover-page-body.json';
import { compareBodyMiddleware } from '../utils/testCaseUtils';

const defaultResponseBody = {
  foersteside: 'Zm9yc3Rlc2lkZWJvZHk=',
  loepenummer: '0001',
};

const onSuccess = (_req, res) => {
  res.status(200);
  res.contentType('application/json; charset=UTF-8');
  res.send(defaultResponseBody);
};

const onSendinnSuccess = (_req, res) =>
  res.status(200).json({
    foersteside: readFileSync(join(__dirname, '../data/innsending-api/files/mini.pdf')).toString('base64'),
    loepenummer: '0001',
  });

export default [
  {
    id: 'foersteside',
    url: '/skjemabygging-proxy/foersteside',
    method: 'POST',
    variants: [
      {
        id: 'success-tc08e-sendinn',
        type: 'middleware',
        options: { middleware: compareBodyMiddleware(tc08e, [], onSendinnSuccess) },
      },
      {
        id: 'success-tc08f-sendinn-description',
        type: 'middleware',
        options: { middleware: compareBodyMiddleware(tc08f, [], onSendinnSuccess) },
      },
      {
        id: 'success-tc08g-sendinn-identified',
        type: 'middleware',
        options: { middleware: compareBodyMiddleware(tc08g, [], onSendinnSuccess) },
      },
      {
        id: 'success-tc08h-sendinn-unidentified',
        type: 'middleware',
        options: { middleware: compareBodyMiddleware(tc08h, [], onSendinnSuccess) },
      },
      {
        id: 'success-tc08i-sendinn-nynorsk',
        type: 'middleware',
        options: { middleware: compareBodyMiddleware(tc08i, [], onSendinnSuccess) },
      },
      {
        id: 'success-tc08j-sendinn-switched-identified',
        type: 'middleware',
        options: { middleware: compareBodyMiddleware(tc08j, [], onSendinnSuccess) },
      },
      {
        id: 'success-tc08k-sendinn-recipient',
        type: 'middleware',
        options: { middleware: compareBodyMiddleware(tc08k, [], onSendinnSuccess) },
      },
      {
        id: 'success-sendinn',
        type: 'json',
        options: {
          status: 200,
          body: {
            foersteside: readFileSync(join(__dirname, '../data/innsending-api/files/mini.pdf')).toString('base64'),
            loepenummer: '0001',
          },
        },
      },
      {
        id: 'success',
        type: 'json',
        options: {
          status: 200,
          body: defaultResponseBody,
        },
      },
      {
        id: 'failure',
        type: 'text',
        options: {
          status: 500,
          body: 'Internal server error',
        },
      },
      {
        id: 'success-tc08a',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(
            tc08a,
            ['innsendingsId', 'mainDocument', 'mainDocumentAlt', 'attachments.fileIds'],
            onSuccess,
          ),
        },
      },
      {
        id: 'success-organizationnumber',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(tc08b, [], onSuccess),
        },
      },
      {
        id: 'success-tc08c-static-pdf-ettersending',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(tc08c, [], onSuccess),
        },
      },
      {
        id: 'success-tc08d',
        type: 'middleware',
        options: {
          middleware: compareBodyMiddleware(tc08d, [], onSuccess),
        },
      },
    ],
  },
];
