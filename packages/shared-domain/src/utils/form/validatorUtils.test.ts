import { validatorUtils } from './validatorUtils';

describe('validatorUtils.ts', () => {
  describe('hasSupportedCharacters', () => {
    it.each([
      '',
      'Hello! #1 * + & @',
      'Æøå ÁáČčĐđŊŋŠšŦŧŽž',
      'e\u0301',
      'First line\r\nSecond line\twith\u00a0spaces',
      'Anne-Lise \u2013 Hansen',
      '\u2022 First item',
      'Ґанна Їжак',
      'Nguyễn Thị Ánh',
      'Ștefan Țurcanu',
      '\u202A+47 123 45 678\u202C',
      'Zero\u200Bwidth\uFEFF',
    ])('accepts ordinary text: %j', (value) => {
      expect(validatorUtils.hasSupportedCharacters(value)).toBe(true);
      expect(validatorUtils.containsEmoji(value)).toBe(false);
    });

    it.each(['😀', '👨‍👩‍👧‍👦', '🇳🇴', '🇳', '🏽', '👍🏽', '1️⃣', '#\u20e3', '©', '™'])(
      'rejects pictographs and emoji sequence parts: %j',
      (value) => {
        expect(validatorUtils.containsEmoji(value)).toBe(true);
        expect(validatorUtils.hasSupportedCharacters(`Text ${value}`)).toBe(false);
      },
    );

    it.each([
      '\uFE0E',
      '\uFE0F',
      '\u2010',
      '\u2011',
      '\u2028',
      '\u2029',
      '\u25CF',
      '\u25CB',
      '\u2043',
      '\u21D2',
      '\u2605',
      '\uF0B7',
      '\uFFFD',
      '\u3000',
      '\uFF11',
      '\u0000',
      '\u01E9',
      '\u0627',
      '\u4E2D',
    ])('rejects characters the PDF font cannot render: %j', (character) => {
      expect(validatorUtils.containsEmoji(character)).toBe(false);
      expect(validatorUtils.hasSupportedCharacters(`Text${character}text`)).toBe(false);
    });
  });

  describe('validatorUtils.isOrganizationNumber', () => {
    it('Valid organization numbers', () => {
      expect(validatorUtils.isOrganizationNumber('889640782')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('974652277')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('824521042')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('874652202')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('991012133')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('995199939')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('921858361')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('916575319')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('993110469')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('891046642')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('8 9 1 0 4 6 6 4 2')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('889640782 ')).toBe(true);
      expect(validatorUtils.isOrganizationNumber(' 889640782')).toBe(true);
      expect(validatorUtils.isOrganizationNumber('889 640 782')).toBe(true);
    });

    it('Not valid control digit', () => {
      expect(validatorUtils.isOrganizationNumber('123456789')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('987654321')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('891046643')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('789876546')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('789634345')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('389634347')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('589634347')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('539634347')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('539634357')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('839634357')).toBe(false);
    });

    it('Not valid symbols and spaces', () => {
      expect(validatorUtils.isOrganizationNumber('88964078')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('8896407820')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('889640782a')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('8a9640782')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('88964078 ')).toBe(false);
      expect(validatorUtils.isOrganizationNumber(' 89640782')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('889.640.782')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('NO889640782')).toBe(false);
      expect(validatorUtils.isOrganizationNumber('NO889640782MVA')).toBe(false);
    });
  });
  describe('validatorUtils.isValidAttachmentId', () => {
    it('should return true for valid attachment IDs', () => {
      expect(validatorUtils.isValidAttachmentId('eqgxv3g')).toBe(true);
      expect(validatorUtils.isValidAttachmentId('e26woel')).toBe(true);
      expect(validatorUtils.isValidAttachmentId('personal-id')).toBe(true);
      expect(validatorUtils.isValidAttachmentId('_')).toBe(true);
    });

    it('should return false for invalid attachment IDs', () => {
      expect(validatorUtils.isValidAttachmentId('$fd343j')).toBe(false);
      expect(validatorUtils.isValidAttachmentId('{sdfg44}')).toBe(false);
      expect(validatorUtils.isValidAttachmentId('p%rsonal-id')).toBe(false);
      expect(validatorUtils.isValidAttachmentId('p rsonal-id')).toBe(false);
      expect(validatorUtils.isValidAttachmentId('personal=id')).toBe(false);
    });
  });

  describe('validatorUtils.isNationalIdentityNumber', () => {
    it('accepts valid fnr and dnr', () => {
      expect(validatorUtils.isNationalIdentityNumber('13097248022')).toBe(true);
      expect(validatorUtils.isNationalIdentityNumber('53097248016')).toBe(true);
    });

    it('ignores spaces', () => {
      expect(validatorUtils.isNationalIdentityNumber('130972 48022')).toBe(true);
    });

    it('rejects invalid numbers', () => {
      expect(validatorUtils.isNationalIdentityNumber('13097248023')).toBe(false);
      expect(validatorUtils.isNationalIdentityNumber('12345678911')).toBe(false);
    });

    it('rejects test-type numbers (hnr/tnr) unless allowTestTypes is set', () => {
      expect(validatorUtils.isNationalIdentityNumber('13527248013')).toBe(false);
      expect(validatorUtils.isNationalIdentityNumber('13527248013', { allowTestTypes: true })).toBe(true);
      expect(validatorUtils.isNationalIdentityNumber('10915596784', { allowTestTypes: true })).toBe(true);
    });
  });
});
