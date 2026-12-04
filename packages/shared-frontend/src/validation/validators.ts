import {
  dateUtils,
  formatUtils,
  numberUtils,
  ValidationTextKey,
  validatorUtils,
} from '@navikt/skjemadigitalisering-shared-domain';
import * as ibantools from 'ibantools';
import { getMonthLocale } from '../components/date/dateFieldUtils';
import { isValidEmailAddress } from '../components/email/emailAddressUtils';

/**
 * An authored regular expression the value must match, with the message the author wrote for it.
 * Form-definition adapters normalize the legacy `validate.pattern`/`customMessage`/`patternMessage`
 * properties into this shape, so validation itself never has to know they existed.
 */
interface PatternRule {
  expression: string;
  message?: string;
}

/**
 * A value the field must not be equal to, already resolved by whoever built the rules, together
 * with the message authored for it. Validation never looks a value up itself.
 *
 * `comparison` keeps the distinction the legacy expressions made: `string` mirrors
 * `String(input) !== other` (only the entered value is coerced, so a number reference never
 * matches), `strict` mirrors `input !== other`.
 */
interface NotEqualRule {
  value: unknown;
  message: string;
  comparison: 'strict' | 'string';
}

interface MinAnsweredRule {
  count: number;
  /** Authored message; without it the group gets the standard required message. */
  message?: string;
}

interface ValidationRules {
  required?: boolean;
  /** Replaces the standard required message, for a field whose own wording says what is missing. */
  requiredMessage?: string;
  onlyAvailableItems?: string[];
  minLength?: number;
  maxLength?: number;
  email?: boolean;
  supportedCharacters?: boolean;
  coverPageValue?: boolean;
  postalCode?: boolean;
  numberType?: 'integer' | 'decimal';
  min?: number;
  max?: number;
  year?: boolean;
  minYear?: number;
  maxYear?: number;
  date?: boolean;
  fromDate?: string;
  toDate?: string;
  month?: boolean;
  monthMinYear?: number;
  monthMaxYear?: number;
  organizationNumber?: boolean;
  nationalIdentityNumber?: boolean;
  accountNumber?: boolean;
  iban?: boolean;
  digitsOnly?: boolean;
  drivingListParkingExpense?: {
    date: string;
    enforceMaxHundred?: boolean;
  };
  phoneNumber?: {
    showAreaCode?: boolean;
    /** The calling code the user selected, e.g. `+47`. Only a Norwegian number has a fixed length. */
    countryCallingCode?: string;
  };
  pattern?: PatternRule;
  notEqual?: NotEqualRule;
  /** At least one uploaded file is required (attachment upload controls). */
  requiredFiles?: boolean;
  requiredFilesMessage?: string;
  /** A group needs this many answered children. The value is the number of answered children. */
  minAnswered?: MinAnsweredRule;
}

interface RuleViolation {
  /** A validation text key such as `required` (see `TEXTS.validering`), or a message authored for the field. */
  textKey: string;
  params: Record<string, string | number>;
}

// Built-in messages go through this helper so that their keys are checked against TEXTS.validering.
const ruleViolation = (textKey: ValidationTextKey, params: RuleViolation['params'] = {}): RuleViolation => ({
  textKey,
  params,
});

const getSelectValue = (value: unknown) =>
  typeof value === 'object' && value !== null && 'value' in value && typeof value.value === 'string'
    ? value.value
    : typeof value === 'string'
      ? value
      : undefined;

interface ValidationOptions {
  allowTestTypes?: boolean;
}

const isDigitsOnly = (value: string) => /^\d+$/.test(value);

const isEqualToRuleValue = (value: unknown, rule: NotEqualRule): boolean => {
  const other: unknown = rule.value;
  return rule.comparison === 'string' ? (String(value) as unknown) === other : value === other;
};

const toIbanViolation = (value: string, field: string): RuleViolation | undefined => {
  const { ValidationErrorsIBAN, validateIBAN } = ibantools;
  const { valid, errorCodes } = validateIBAN(formatUtils.removeAllSpaces(value));

  if (valid) {
    return undefined;
  }

  if (errorCodes.includes(ValidationErrorsIBAN.WrongBBANLength)) {
    return ruleViolation('wrongBBANLength', { field });
  }

  if (errorCodes.includes(ValidationErrorsIBAN.NoIBANCountry)) {
    return ruleViolation('noIBANCountry', { field });
  }

  return ruleViolation('invalidIBAN', { field });
};

/**
 * Pure validation: returns the first violation (message key + params) for a value, or undefined.
 * Translation happens at the boundary (ValidationContext), so these stay framework-decoupled.
 */
const validateValue = (
  value: unknown,
  field: string,
  rules: ValidationRules,
  currentLanguage: string = 'nb',
  options: ValidationOptions = {},
): RuleViolation | undefined => {
  if (rules.drivingListParkingExpense && typeof value === 'string') {
    if (value.trim() === '') {
      return undefined;
    }

    if (!isDigitsOnly(value.trim())) {
      return ruleViolation('validParkingExpenses', {
        dato: dateUtils.toLocaleDate(rules.drivingListParkingExpense.date),
      });
    }

    if (rules.drivingListParkingExpense.enforceMaxHundred && Number(value) > 100) {
      return ruleViolation('parkingExpensesAboveHundred');
    }
  }
  if (rules.requiredFiles && (!Array.isArray(value) || value.length === 0)) {
    return rules.requiredFilesMessage === undefined
      ? ruleViolation('fileMissing', { field })
      : { textKey: rules.requiredFilesMessage, params: { field } };
  }
  if (rules.required && (value === false || validatorUtils.isEmpty(value))) {
    return rules.requiredMessage === undefined
      ? ruleViolation('required', { field })
      : { textKey: rules.requiredMessage, params: { field } };
  }
  if (rules.minAnswered && (typeof value !== 'number' || value < rules.minAnswered.count)) {
    return rules.minAnswered.message === undefined
      ? ruleViolation('required', { field })
      : { textKey: rules.minAnswered.message, params: { field, count: rules.minAnswered.count } };
  }
  if (validatorUtils.isEmpty(value)) {
    return undefined;
  }
  if (rules.onlyAvailableItems) {
    const selectValue = getSelectValue(value);
    if (!selectValue || !rules.onlyAvailableItems.includes(selectValue)) {
      return ruleViolation('required', { field });
    }
  }
  if (rules.minLength !== undefined && typeof value === 'string' && value.length < rules.minLength) {
    return ruleViolation('minLength', { field, length: rules.minLength });
  }
  if (rules.maxLength !== undefined && typeof value === 'string' && value.length > rules.maxLength) {
    return ruleViolation('maxLength', { field, length: rules.maxLength });
  }
  if (rules.pattern && typeof value === 'string' && !new RegExp(`^(?:${rules.pattern.expression})$`).test(value)) {
    const params = { field, pattern: rules.pattern.expression };
    return rules.pattern.message === undefined
      ? ruleViolation('pattern', params)
      : { textKey: rules.pattern.message, params };
  }
  if (rules.email && typeof value === 'string' && !isValidEmailAddress(value.trim())) {
    return ruleViolation('invalid_email', { field });
  }
  if (rules.supportedCharacters && typeof value === 'string' && !validatorUtils.hasSupportedCharacters(value)) {
    return ruleViolation('containsUnsupportedCharacters', { field });
  }
  if (rules.coverPageValue && typeof value === 'string' && !validatorUtils.isValidCoverPageValue(value)) {
    return ruleViolation('containsInvalidCharacters', { field });
  }
  if (rules.postalCode && typeof value === 'string' && (value.length !== 4 || !isDigitsOnly(value))) {
    return ruleViolation('invalidPostalCode', { field });
  }
  if (rules.organizationNumber && typeof value === 'string' && !validatorUtils.isOrganizationNumber(value)) {
    return ruleViolation('orgNrCustomError', { field });
  }
  if (rules.accountNumber && typeof value === 'string' && !validatorUtils.isAccountNumber(value)) {
    return ruleViolation('accountNumberCustomError', { field });
  }
  if (rules.iban && typeof value === 'string') {
    return toIbanViolation(value, field);
  }
  if (rules.digitsOnly && typeof value === 'string' && !isDigitsOnly(value)) {
    return ruleViolation('digitsOnly', { field });
  }
  if (
    rules.nationalIdentityNumber &&
    typeof value === 'string' &&
    !validatorUtils.isNationalIdentityNumber(value, { allowTestTypes: options.allowTestTypes })
  ) {
    return ruleViolation('fodselsnummerDNummer', { field });
  }
  if (rules.notEqual && isEqualToRuleValue(value, rules.notEqual)) {
    return { textKey: rules.notEqual.message, params: { field } };
  }
  if (rules.phoneNumber && typeof value === 'string') {
    const { showAreaCode, countryCallingCode } = rules.phoneNumber;

    if (showAreaCode && countryCallingCode === '+47') {
      if (!isDigitsOnly(value)) {
        return ruleViolation('digitsOnly', { field });
      }
      if (value.length !== 8) {
        return ruleViolation('phoneNumberLength', { field });
      }
    }

    if (!showAreaCode && (!/^[\d\-()+\s]+$/.test(value) || /[a-zA-Z]/.test(value))) {
      return ruleViolation('digitsOnly', { field });
    }
  }
  if (rules.date && typeof value === 'string') {
    const normalizedDate = dateUtils.isValid(value, 'submission') ? value : dateUtils.toSubmissionDate(value);
    if (!dateUtils.isValid(normalizedDate, 'submission')) {
      return ruleViolation('invalid_date', { field });
    }
    if (rules.fromDate && dateUtils.isBeforeDate(normalizedDate, rules.fromDate)) {
      return ruleViolation('minDate', { field, minDate: dateUtils.toLocaleDate(rules.fromDate) });
    }
    if (rules.toDate && dateUtils.isBeforeDate(rules.toDate, normalizedDate)) {
      return ruleViolation('maxDate', { field, maxDate: dateUtils.toLocaleDate(rules.toDate) });
    }
  }
  if (rules.month && typeof value === 'string') {
    const locale = getMonthLocale(currentLanguage);
    const normalizedMonth = dateUtils.toSubmissionDateMonth(value, locale);
    if (!dateUtils.isValidMonthSubmission(normalizedMonth)) {
      return ruleViolation('invalid_date', { field });
    }
    if (
      rules.monthMinYear !== undefined &&
      dateUtils.isBeforeDate(normalizedMonth, dateUtils.startOfYear(String(rules.monthMinYear)).toISODate() ?? '')
    ) {
      return ruleViolation('minYear', { field, minYear: rules.monthMinYear });
    }
    if (
      rules.monthMaxYear !== undefined &&
      dateUtils.isAfterDate(normalizedMonth, dateUtils.endOfYear(String(rules.monthMaxYear)).toISODate() ?? '')
    ) {
      return ruleViolation('maxYear', { field, maxYear: rules.monthMaxYear });
    }
  }
  if (rules.year && value !== undefined) {
    const normalizedYear = String(value).replace(/\s+/g, '');
    if (!numberUtils.isValidInteger(normalizedYear)) {
      return ruleViolation('integer', { field });
    }
    if (normalizedYear.length !== 4) {
      return ruleViolation('yearLength', { field });
    }
    if (!numberUtils.isBiggerOrEqualMin(normalizedYear, rules.minYear)) {
      return ruleViolation('minYear', { field, minYear: rules.minYear ?? '' });
    }
    if (!numberUtils.isSmallerOrEqualMax(normalizedYear, rules.maxYear)) {
      return ruleViolation('maxYear', { field, maxYear: rules.maxYear ?? '' });
    }
  }
  if (rules.numberType && (typeof value === 'string' || typeof value === 'number')) {
    const normalizedValue = String(value);
    const normalizedNumber =
      rules.numberType === 'decimal'
        ? normalizedValue.replace(/\s/g, '').replace(',', '.')
        : formatUtils.removeAllSpaces(normalizedValue);
    const valid =
      rules.numberType === 'decimal'
        ? numberUtils.isValidDecimal(normalizedNumber)
        : numberUtils.isValidInteger(normalizedNumber);
    if (!valid) {
      return ruleViolation(rules.numberType === 'decimal' ? 'decimal' : 'integer', { field });
    }
    if (!numberUtils.isBiggerOrEqualMin(normalizedNumber, rules.min)) {
      return ruleViolation('min', { field, min: rules.min ?? '' });
    }
    if (!numberUtils.isSmallerOrEqualMax(normalizedNumber, rules.max)) {
      return ruleViolation('max', { field, max: rules.max ?? '' });
    }
  }
  return undefined;
};

export { validateValue };
export type { MinAnsweredRule, NotEqualRule, PatternRule, RuleViolation, ValidationOptions, ValidationRules };
