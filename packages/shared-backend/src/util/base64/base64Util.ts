import { ResponseError } from '@navikt/skjemadigitalisering-shared-domain';

const base64Encode = (data: string) => {
  return Buffer.from(data).toString('base64');
};

const base64EncodeByteArray = (data: number[]) => {
  return Buffer.from(data).toString('base64');
};

const base64Decode = (data: string | null) => {
  return data ? Buffer.from(data, 'base64') : undefined;
};

const objectToByteArray = (obj: object) => Array.from(new TextEncoder().encode(JSON.stringify(obj)));

const requireBase64Decode = (data: string | null | undefined, errorMessage: string) => {
  const decoded = base64Decode(data ?? null);
  if (!decoded) {
    throw new ResponseError('INTERNAL_SERVER_ERROR', errorMessage);
  }

  return decoded;
};

const base64Util = { base64Decode, base64Encode, base64EncodeByteArray, objectToByteArray, requireBase64Decode };

export default base64Util;
