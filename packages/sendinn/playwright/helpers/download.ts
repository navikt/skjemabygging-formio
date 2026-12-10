import { type Download, expect } from '@test';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// The mock server's default proxy.foersteside response, which the backend passes through unchanged.
const coverPagePdfPath = resolve(
  import.meta.dirname,
  '../../../../mocks/server/endpoints/innsending-api/data/mini.pdf',
);

const expectPdf = async (download: Download, formPath: string) => {
  expect(download.suggestedFilename()).toMatch(new RegExp(`^${formPath}-\\d{8}\\.pdf$`));
  const stream = await download.createReadStream();
  if (!stream) throw new Error('Expected downloaded PDF bytes.');
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const pdf = Buffer.concat(chunks);
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf).toEqual(await readFile(coverPagePdfPath));
};

export { expectPdf };
