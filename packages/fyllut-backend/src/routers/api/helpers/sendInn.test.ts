import { base64Util } from '@navikt/skjemadigitalisering-shared-backend';
import { Form, Submission } from '@navikt/skjemadigitalisering-shared-domain';
import { assembleSendInnSoknadBody, byteArrayToObject, sanitizeInnsendingsId, validateInnsendingsId } from './sendInn';

const { base64Decode, base64EncodeByteArray, objectToByteArray } = base64Util;

const defaultFormProperties = { skjemanummer: 'NAV123', tema: 'TEMA', ettersendelsesfrist: '14' };
const defaultForm = {
  skjemanummer: 'NAV123',
  title: 'Standard skjema',
  path: 'nav123',
  revision: 42,
  components: [],
  properties: defaultFormProperties,
} as unknown as Form;
const defaultRequestBody = {
  form: defaultForm,
  submission: { q: 'a' } as unknown as Submission,
  language: 'nb' as const,
};

const idPortenPid = '123456789';

const expectedSubmissionAsBase64 = base64EncodeByteArray(
  objectToByteArray({
    language: 'nb',
    formRevision: 42,
    data: { q: 'a' },
  }),
);

describe('sendInn API helper', () => {
  describe('sanitizeInnsendingsId', () => {
    it("removes all instances of '/' from innsendingsId", () => {
      expect(sanitizeInnsendingsId('abc/def/123')).toBe('abcdef123');
    });

    it("removes all instances of '.' from innsendingsId", () => {
      expect(sanitizeInnsendingsId('abc.def.123')).toBe('abcdef123');
    });

    it("removes both '/' and '.' from innsendingsId", () => {
      expect(sanitizeInnsendingsId('/abc/def.123/456.789.ABC.DEF.')).toBe('abcdef123456789ABCDEF');
    });
  });

  describe('validateInnsendingsId', () => {
    it('returns undefined when the innsendingsId is valid', () => {
      expect(validateInnsendingsId('12345678-ABCD-cdef-9876-12345678abcd')).toBeUndefined();
    });

    it('returns an error message when innsendingsId is missing', () => {
      expect(validateInnsendingsId(undefined)).toBe('InnsendingsId mangler.');
    });

    it('returns an error message when innsendingsId contains illegal character /', () => {
      expect(validateInnsendingsId('abcd/123-ABCD-cdef-9876-12345678abcd')).toBe(
        'abcd/123-ABCD-cdef-9876-12345678abcd er ikke en gyldig innsendingsId.',
      );
    });

    it('returns an error message when innsendingsId contains illegal character .', () => {
      expect(validateInnsendingsId('abcd.123-ABCD-cdef-9876-12345678abcd')).toBe(
        'abcd.123-ABCD-cdef-9876-12345678abcd er ikke en gyldig innsendingsId.',
      );
    });
  });

  describe('assembleSendInnSoknadBody', () => {
    const body = assembleSendInnSoknadBody(defaultRequestBody, idPortenPid);

    it('adds the pid and form metadata', () => {
      expect(body).toMatchObject({
        brukerId: idPortenPid,
        skjemanr: defaultFormProperties.skjemanummer,
        tema: defaultFormProperties.tema,
        tittel: defaultForm.title,
        spraak: defaultRequestBody.language,
      });
    });

    it('creates hoveddokument without a PDF for drafts', () => {
      expect(body.hoveddokument).toMatchObject({
        vedleggsnr: defaultFormProperties.skjemanummer,
        tittel: defaultForm.title,
        mimetype: 'application/pdf',
        document: null,
      });
    });

    it('creates hoveddokumentVariant with the encoded draft data', () => {
      expect(body.hoveddokumentVariant).toMatchObject({
        vedleggsnr: defaultFormProperties.skjemanummer,
        tittel: defaultForm.title,
        mimetype: 'application/json',
        document: expectedSubmissionAsBase64,
      });
    });

    it('adds ettersendelsesfrist as a number', () => {
      expect(body.fristForEttersendelse).toBe(14);
    });

    it('does not send attachments or other documentation with a draft', () => {
      const requestBodyWithAttachments = {
        ...defaultRequestBody,
        attachments: [{ vedleggsnr: '1' }],
        otherDocumentation: true,
      };
      const draftBody = assembleSendInnSoknadBody(requestBodyWithAttachments, idPortenPid);

      expect(draftBody).not.toHaveProperty('vedleggsListe');
      expect(draftBody).not.toHaveProperty('kanLasteOppAnnet');
    });

    it('translates form metadata', () => {
      const requestBodyWithTranslation = {
        ...defaultRequestBody,
        language: 'en' as const,
        translations: { 'Standard skjema': { en: 'Form' } },
      };
      const draftBody = assembleSendInnSoknadBody(requestBodyWithTranslation, idPortenPid);

      expect(draftBody).toMatchObject({ spraak: 'en', tittel: 'Form' });
      expect(draftBody.hoveddokument).toMatchObject({ label: 'Form', tittel: 'Form' });
      expect(draftBody.hoveddokumentVariant).toMatchObject({ label: 'Form', tittel: 'Form' });
    });
  });

  describe('Byte array conversion', () => {
    const simpleObject = { key: 'key', value: '1235' };
    const specialCharacters = {
      nordicSpecialCharacters: 'æ ä ø ö å Æ Ä Ø Ö Å',
      europeanSpecialCharacters:
        'Á á Ă ă Â â Å å Ä ä Ǟ ǟ Ã ã Ą ą Ā ā Æ æ Ć ć Ĉ ĉ Ċ ċ Ç ç Ď ď Ḑ ḑ Đ đ Ð ð É é Ê ê Ě ě Ë ë Ė ė Ę ę Ē ē Ğ ğ Ĝ ĝ Ġ ġ Ģ ģ Ĥ ĥ Ħ ħ İ ı Í í Ì ì Î î Ï ï Ĩ ĩ Į į Ī ī Ĳ ĳ Ĵ ĵ Ķ ķ Ĺ ĺ Ļ ļ Ł ł Ŀ ŀ Ń ń Ň ň Ñ ñ Ņ ņ Ŋ ŋ Ó ó Ò ò Ô ô Ö ö Ȫ ȫ Ő ő Õ õ Ȯ ȯ Ø ø Ǫ ǫ Ō ō Ọ ọ Œ œ ĸ Ř ř Ŕ ŕ Ŗ ŗ ſ Ś ś Ŝ ŝ Š š Ş ş Ṣ ṣ Ș ș ẞ ß Ť ť Ţ ţ Ț ț Ŧ ŧ Ú ú Ù ù Ŭ ŭ Û û Ů ů Ü ü Ű ű Ũ ũ Ų ų Ū ū Ŵ ŵ Ý ý Ŷ ŷ Ÿ ÿ Ȳ ȳ Ź ź Ž ž Ż ż Þ þ ª º ',
    };

    it('converts an object to byte array, and back to the same object', () => {
      const byteArray = objectToByteArray(simpleObject);
      expect(byteArray.length).toBeGreaterThan(0);
      expect(byteArrayToObject(Buffer.from(byteArray))).toEqual(simpleObject);
    });

    it("handles special characters like 'æøå'", () => {
      const byteArray = objectToByteArray(specialCharacters);
      expect(byteArray.length).toBeGreaterThan(0);
      expect(byteArrayToObject(Buffer.from(byteArray))).toEqual(specialCharacters);
    });

    it('handles special characters when bytearray has been base64 encoded as well', () => {
      const byteArrayBase64 = base64EncodeByteArray(objectToByteArray(specialCharacters));
      expect(byteArrayToObject(base64Decode(byteArrayBase64))).toEqual(specialCharacters);
    });
  });
});
