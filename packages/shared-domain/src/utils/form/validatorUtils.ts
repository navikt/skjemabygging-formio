import { idnr } from '@navikt/fnrvalidator';

const NATIONAL_IDENTITY_PROD_TYPES = ['fnr', 'dnr'];
const NATIONAL_IDENTITY_TEST_TYPES = ['fnr', 'dnr', 'hnr', 'tnr', 'dnr-and-hnr'];

const isNationalIdentityNumber = (value: string, options: { allowTestTypes?: boolean } = {}) => {
  const result = idnr(removeSpaces(value ?? ''));
  if (result.status !== 'valid') {
    return false;
  }
  if (NATIONAL_IDENTITY_PROD_TYPES.includes(result.type)) {
    return true;
  }
  return !!options.allowTestTypes && NATIONAL_IDENTITY_TEST_TYPES.includes(result.type);
};

const isValidCoverPageValue = (value: string) => {
  // Regex is from "foerstesidegenerator" and checks that a string only contains characters that are defined as valid.
  // https://github.com/navikt/foerstesidegenerator/blob/20170afdb8e8efbfa7ced1940290ff40cdc7bb95/app/src/main/java/no/nav/foerstesidegenerator/service/support/PostFoerstesideRequestValidator.java#L42C70-L42C124
  // The flag /u enables full Unicode support. Allows us to match based on Unicode properties such as:
  // p{L} matches any kind of letter from any language
  // p{N} matches any kind of numeric character in any script
  // p{Zs} matches a whitespace character that is invisible, but does take up space
  const validCharactersRegex = /^[\p{L}\p{N}\p{Zs}\n\t\-./;()":,–_'?&+’%#•@»«§]*$/gu;
  return validCharactersRegex.test(value);
};

// Extended_Pictographic: pictographs, including emoji and symbols such as copyright/trademark.
// Regional_Indicator: flag letters; Emoji_Modifier: skin tones; U+20E3: combining keycap.
// Do not use \p{Emoji}, which also matches ordinary digits, # and *.
const emojiRegex = /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u20E3]/u;
const containsEmoji = (value: string) => emojiRegex.test(value);

// U+FE0E/FE0F: text/emoji variation selectors; U+2028/2029: line/paragraph separators.
// U+E000-F8FF: private-use characters, including pasted Word bullets (U+F0B7).
// U+FFFD: replacement character from broken text encoding.
// U+2010/2011: hyphen and non-breaking hyphen, missing from the familie-pdf font (SourceSansPro).
// U+25A0-25FF: Geometric Shapes, such as pasted bullets (●, ○, ▪). The font lacks most of the block.
const unsupportedCharactersRegex = /[\uFE0E\uFE0F\u2010\u2011\u2028\u2029\u25A0-\u25FF\uE000-\uF8FF\uFFFD]/u;

// Reject common pasted characters that cause PDF problems, not every unsupported font glyph.
const hasSupportedCharacters = (value: string) => !containsEmoji(value) && !unsupportedCharactersRegex.test(value);

const isOrganizationNumber = (organizationNumber: string) => {
  organizationNumber = removeSpaces(organizationNumber);
  if (/^\d{9}$/.test(organizationNumber)) {
    return mod11(organizationNumber, [3, 2, 7, 6, 5, 4, 3, 2]);
  }
  return false;
};

const isAccountNumber = (accountNumber: string) => {
  accountNumber = removeSpaces(accountNumber);
  if (/^\d{11}$/.test(accountNumber)) {
    return mod11(accountNumber, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]);
  }
  return false;
};

const mod11 = (value: string, weights: Array<number>) => {
  let sum = 0;
  weights.forEach((element, index) => {
    sum += parseInt(value.charAt(index), 10) * element;
  });
  const checkDigit = parseInt(value.slice(-1), 10);
  const remainder = sum % 11;
  return checkDigit === (remainder === 0 ? 0 : 11 - remainder);
};

const removeSpaces = (input: string) => {
  return input.replace(/\s+/g, '');
};

const isValidUuid = (value: string): boolean => {
  const validUuidExpr = /^[0-9a-fA-F]{8}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{4}\b-[0-9a-fA-F]{12}$/;
  return validUuidExpr.test(value);
};

const isValidFormPath = (value: string): boolean => /^[a-z0-9]+$/.test(value);

const isEmpty = (value: any) => {
  return value === '' || value === null || value === undefined || (Array.isArray(value) && value.length === 0);
};

const isValidMinLength = (value: any, minLength: number) => {
  return (typeof value === 'string' || value instanceof String) && value.length < minLength;
};

const isValidMaxLength = (value: any, maxLength: number) => {
  return (typeof value === 'string' || value instanceof String) && value.length > maxLength;
};

const validAttachmentIdExpr = /^[a-zA-Z0-9_-]+$/;
const isValidAttachmentId = (value: string): boolean => {
  return validAttachmentIdExpr.test(value);
};

const validatorUtils = {
  isOrganizationNumber,
  isAccountNumber,
  isNationalIdentityNumber,
  isValidCoverPageValue,
  containsEmoji,
  hasSupportedCharacters,
  isValidUuid,
  isValidFormPath,
  isValidAttachmentId,
  isEmpty,
  isValidMinLength,
  isValidMaxLength,
};

export { validatorUtils };
