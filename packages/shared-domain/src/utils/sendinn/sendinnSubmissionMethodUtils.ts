import { SendinnEnabledSubmissionMethod, SendinnSubmissionMethod } from '../../models';
import { stringUtils } from '../string';

type SendinnMethodOutcome =
  | { action: 'start'; method: SendinnEnabledSubmissionMethod }
  | { action: 'redirect'; method: 'digital' }
  | { action: 'choose'; methods: SendinnSubmissionMethod[] }
  | { action: 'unavailable' };

const ENABLED_METHODS: readonly SendinnEnabledSubmissionMethod[] = ['paper', 'digitalnologin'];
const ALL_METHODS: readonly SendinnSubmissionMethod[] = ['digital', 'digitalnologin', 'paper'];
const SUBSEQUENT_SUBMISSION_TYPES = ['DIGITAL', 'DIGITAL_NO_LOGIN', 'PAPER'] as const;

const isSendinnEnabledSubmissionMethod = (value: string): value is SendinnEnabledSubmissionMethod =>
  ENABLED_METHODS.includes(value as SendinnEnabledSubmissionMethod);

const isSendinnSubmissionMethod = (value: string): value is SendinnSubmissionMethod =>
  ALL_METHODS.includes(value as SendinnSubmissionMethod);

const hasPermittedSubsequentSubmission = (subsequentSubmissionTypes: unknown): boolean =>
  Array.isArray(subsequentSubmissionTypes) &&
  SUBSEQUENT_SUBMISSION_TYPES.some((type) => subsequentSubmissionTypes.includes(type));

const resolveAvailableMethods = (
  subsequentSubmissionTypes: unknown,
  enabledMethods: readonly SendinnEnabledSubmissionMethod[],
): SendinnSubmissionMethod[] => {
  if (!Array.isArray(subsequentSubmissionTypes)) {
    return [];
  }
  const available: SendinnSubmissionMethod[] = [];
  if (subsequentSubmissionTypes.includes('DIGITAL')) {
    available.push('digital');
  }
  if (subsequentSubmissionTypes.includes('DIGITAL_NO_LOGIN') && enabledMethods.includes('digitalnologin')) {
    available.push('digitalnologin');
  }
  if (subsequentSubmissionTypes.includes('PAPER') && enabledMethods.includes('paper')) {
    available.push('paper');
  }
  return available;
};

const toDirectOutcome = (method: SendinnSubmissionMethod): SendinnMethodOutcome =>
  method === 'digital' ? { action: 'redirect', method: 'digital' } : { action: 'start', method };

const resolveMethodOutcome = (
  subParams: readonly string[],
  availableMethods: readonly SendinnSubmissionMethod[],
): SendinnMethodOutcome => {
  if (subParams.length > 1) {
    return { action: 'unavailable' };
  }
  if (subParams.length === 1) {
    const requested = subParams[0];
    if (!isSendinnSubmissionMethod(requested) || !availableMethods.includes(requested)) {
      return { action: 'unavailable' };
    }
    return toDirectOutcome(requested);
  }
  if (availableMethods.length === 0) {
    return { action: 'unavailable' };
  }
  if (availableMethods.length === 1) {
    return toDirectOutcome(availableMethods[0]);
  }
  return { action: 'choose', methods: [...availableMethods] };
};

const buildFyllutEttersendingUrl = (baseUrl: string, formPath: string, search: string): string =>
  `${stringUtils.trimTrailingSlashes(baseUrl)}/${encodeURIComponent(formPath)}${search}`;

const sendinnSubmissionMethodUtils = {
  buildFyllutEttersendingUrl,
  hasPermittedSubsequentSubmission,
  isSendinnEnabledSubmissionMethod,
  isSendinnSubmissionMethod,
  resolveAvailableMethods,
  resolveMethodOutcome,
};

export { sendinnSubmissionMethodUtils };
export type { SendinnMethodOutcome };
