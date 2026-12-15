import { sanitizeTextInput } from './textInputSanitizer';
import { validatorUtils } from './validatorUtils';

describe('sanitizeTextInput', () => {
  it('removes invisible control characters while preserving tab and literal escape text', () => {
    expect(sanitizeTextInput('\u0000\u0001\u0008Test\u000E\u001F\u007F\u0080\u009F\t\\u0000')).toBe('Test\t\\u0000');
  });

  it('normalizes line breaks to spaces in single-line fields and newlines in multiline fields', () => {
    const input = 'Line1\r\nLine2\rLine3\u000BLine4\u000CLine5\u2028Line6\u2029Line7\nLine8';

    expect(sanitizeTextInput(input)).toBe('Line1 Line2 Line3 Line4 Line5 Line6 Line7 Line8');
    expect(sanitizeTextInput(input, { multiline: true })).toBe(
      'Line1\nLine2\nLine3\nLine4\nLine5\nLine6\nLine7\nLine8',
    );
    expect(sanitizeTextInput('a\r\u0000\nb', { multiline: true })).toBe('a\nb');
  });

  it('removes invisible zero-width and bidi formatting characters without breaking emoji sequences', () => {
    expect(sanitizeTextInput('\uFEFF\u200B\u00AD\u202A+47 123 45 678\u202C\u2060\u200E')).toBe('+47 123 45 678');
    expect(sanitizeTextInput('Family 👨‍👩‍👧‍👦 Keycap 1️⃣')).toBe('Family 👨‍👩‍👧‍👦 Keycap 1️⃣');
  });

  it('normalizes exotic spaces to regular ASCII spaces', () => {
    expect(sanitizeTextInput('A\u00A0B\u2002C\u2009D\u202FE\u3000F')).toBe('A B C D E F');
  });

  it('replaces unsupported hyphens, quotes, and Word bullets while preserving already valid punctuation', () => {
    expect(sanitizeTextInput('a\u2010b\u2011c\uFE58d\uFE63e\uFF0Df \u2013 \u2014 g')).toBe(
      'a-b-c-d-e-f \u2013 \u2014 g',
    );
    expect(sanitizeTextInput('\u201Bsingle\uFF07 \u201Fdouble\uFF02 \u2018ok\u2019 \u201Cok\u201D «ok»')).toBe(
      '\'single\' "double" \u2018ok\u2019 \u201Cok\u201D «ok»',
    );
    expect(sanitizeTextInput('\u2023 \u2043 \u25CB \u25CF \uF06E \uF076 \uF0A7 \uF0B7 \uF0D8 \uF0FC')).toBe(
      '• • • • • • • • • •',
    );
  });

  it('composes decomposed Unicode characters to NFC when supported and keeps valid decomposed pairs otherwise', () => {
    expect(sanitizeTextInput('A\u030Ase e\u0301 A\u200B\u030A e\u00AD\u0301')).toBe('Åse é Å é');

    const skoltSami = sanitizeTextInput('k\u030C ʒ\u030C ø\u0301');
    expect(skoltSami).toBe('k\u030C ʒ\u030C ø\u0301');
    expect(validatorUtils.hasSupportedCharacters(skoltSami)).toBe(true);
  });

  it('keeps visible unsupported characters intact so validation still rejects them', () => {
    expect(sanitizeTextInput('Hello 😀 ★ \uFFFD 中文')).toBe('Hello 😀 ★ \uFFFD 中文');
  });

  it('produces valid idempotent output across all sanitized categories', () => {
    const dirty = '\u0000A\u200B\u030A\u202F\u2011\u201B\u201F\uF0A7\r\u0000\n\u000B';
    const once = sanitizeTextInput(dirty, { multiline: true });

    expect(once).toBe('Å -\'"•\n\n');
    expect(sanitizeTextInput(once, { multiline: true })).toBe(once);
    expect(validatorUtils.hasSupportedCharacters(once)).toBe(true);
    expect(validatorUtils.isValidCoverPageValue(once)).toBe(true);
  });
});
