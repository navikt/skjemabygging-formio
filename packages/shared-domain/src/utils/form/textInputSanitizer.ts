import { pdfFontCharactersRegex } from './pdfFontCharacters';

type SanitizeTextInputOptions = {
  multiline?: boolean;
};

// Characters removed without replacement because users cannot see or manually delete them.
// Preserves U+0009 (tab), U+000A (line feed), U+200D (ZWJ), and U+FE00-U+FE0F (variation selectors)
// so valid whitespace and rejected multi-codepoint emoji sequences stay intact.
const REMOVED_CHARACTERS = [
  '\\u0000-\\u0008', // C0 control characters (NUL..BS)
  '\\u000E-\\u001F', // C0 control characters (SO..US)
  '\\u007F', // DEL
  '\\u0080-\\u009F', // C1 control characters
  '\\u00AD', // Soft hyphen
  '\\u061C', // Arabic letter mark
  '\\u180E', // Mongolian vowel separator
  '\\u200B', // Zero-width space
  '\\u200C', // Zero-width non-joiner
  '\\u200E-\\u200F', // Left-to-right and right-to-left marks
  '\\u202A-\\u202E', // Bidi embedding, override, and pop (e.g. iOS Contacts copy)
  '\\u2060-\\u2064', // Word joiner and invisible math operators
  '\\u2066-\\u2069', // Bidi isolates
  '\\uFEFF', // Byte order mark (BOM)
];

// Non-standard whitespace characters -> regular ASCII space (U+0020).
const SPACE_CHARACTERS = [
  '\\u00A0', // No-break space
  '\\u1680', // Ogham space mark
  '\\u2000-\\u200A', // En, em, thin, hair, and figure spaces
  '\\u202F', // Narrow no-break space (macOS, iOS, Word)
  '\\u205F', // Medium mathematical space
  '\\u3000', // Ideographic space
];

// Hyphens and dashes not in pdfFontCharactersRegex -> ASCII hyphen-minus (U+002D).
// Valid dashes such as U+2013 (en dash) and U+2014 (em dash) are preserved.
const HYPHEN_CHARACTERS = [
  '\\u2010', // Hyphen
  '\\u2011', // Non-breaking hyphen
  '\\uFE58', // Small em dash
  '\\uFE63', // Small hyphen-minus
  '\\uFF0D', // Fullwidth hyphen-minus
];

// Single quotes not in pdfFontCharactersRegex -> ASCII apostrophe (U+0027).
// Valid curly quotes such as U+2018 and U+2019 are preserved.
const SINGLE_QUOTE_CHARACTERS = [
  '\\u201B', // Single high-reversed-9 quotation mark
  '\\uFF07', // Fullwidth apostrophe
];

// Double quotes not in pdfFontCharactersRegex -> ASCII quotation mark (U+0022).
// Valid curly quotes and guillemets («») are preserved.
const DOUBLE_QUOTE_CHARACTERS = [
  '\\u201F', // Double high-reversed-9 quotation mark
  '\\uFF02', // Fullwidth quotation mark
];

// Word and PDF bullets not in pdfFontCharactersRegex -> standard bullet (U+2022).
const BULLET_CHARACTERS = [
  '\\u2023', // Triangular bullet
  '\\u2043', // Hyphen bullet
  '\\u25CB', // White circle
  '\\u25CF', // Black circle
  '\\uF06E', // Word Wingdings filled square bullet (Private Use Area)
  '\\uF076', // Word Wingdings diamond bullet (Private Use Area)
  '\\uF0A7', // Word Wingdings square bullet, 3rd-level default (Private Use Area)
  '\\uF0B7', // Word Symbol-font round bullet (Private Use Area)
  '\\uF0D8', // Word Wingdings arrowhead bullet (Private Use Area)
  '\\uF0FC', // Word Wingdings checkmark bullet (Private Use Area)
];

// Non-standard line breaks -> '\n' in multiline fields or ' ' in single-line fields.
const LINE_BREAK_CHARACTERS = [
  '\\r', // Carriage return
  '\\u000B', // Vertical tab (Word Shift+Enter)
  '\\u000C', // Form feed
  '\\u2028', // Line separator
  '\\u2029', // Paragraph separator
];

const REMOVED_CHARACTERS_PATTERN = new RegExp(`[${REMOVED_CHARACTERS.join('')}]`, 'g');
const MULTILINE_LINE_BREAK_PATTERN = new RegExp(`\\r\\n|[${LINE_BREAK_CHARACTERS.join('')}]`, 'g');
const SINGLE_LINE_BREAK_PATTERN = new RegExp(`\\r\\n|[\\n${LINE_BREAK_CHARACTERS.join('')}]`, 'g');

// All replacement targets are accepted by both pdfFontCharactersRegex and isValidCoverPageValue.
const TEXT_REPLACEMENT_RULES = [
  { pattern: new RegExp(`[${SPACE_CHARACTERS.join('')}]`, 'g'), replacement: ' ' },
  { pattern: new RegExp(`[${HYPHEN_CHARACTERS.join('')}]`, 'g'), replacement: '-' },
  { pattern: new RegExp(`[${SINGLE_QUOTE_CHARACTERS.join('')}]`, 'g'), replacement: "'" },
  { pattern: new RegExp(`[${DOUBLE_QUOTE_CHARACTERS.join('')}]`, 'g'), replacement: '"' },
  { pattern: new RegExp(`[${BULLET_CHARACTERS.join('')}]`, 'g'), replacement: '•' },
];

// Compose letter + combining mark sequences to NFC only when the precomposed code point is in the
// PDF font set; otherwise keep the decomposed sequence so valid letters such as k\u030C stay valid.
const composeSupportedNfc = (value: string): string =>
  value.replace(/\P{M}\p{M}+/gu, (sequence) => {
    const composed = sequence.normalize('NFC');
    return pdfFontCharactersRegex.test(composed) ? composed : sequence;
  });

const sanitizeTextInput = (value: string, options: SanitizeTextInputOptions = {}): string => {
  const { multiline = false } = options;
  const lineBreakPattern = multiline ? MULTILINE_LINE_BREAK_PATTERN : SINGLE_LINE_BREAK_PATTERN;

  // Strip invisible characters before normalizing line breaks and composing NFC, so hidden marks
  // inside CRLF or between a base letter and combining accent do not leave extra breaks or NFD text.
  const withoutInvisible = value.replace(REMOVED_CHARACTERS_PATTERN, '');
  const withNormalizedBreaks = withoutInvisible.replace(lineBreakPattern, multiline ? '\n' : ' ');
  const replaced = TEXT_REPLACEMENT_RULES.reduce(
    (result, rule) => result.replace(rule.pattern, rule.replacement),
    withNormalizedBreaks,
  );

  return composeSupportedNfc(replaced);
};

export { sanitizeTextInput };
export type { SanitizeTextInputOptions };
