import { SendinnEnabledSubmissionMethod, SendinnSubmissionMethod, SubmissionType } from '../../models';
import { submissionTypesUtils } from '../submission';

type SendinnMethodOutcome =
  | { action: 'start'; method: SendinnEnabledSubmissionMethod }
  | { action: 'redirect'; method: 'digital' }
  | { action: 'choose'; methods: SendinnSubmissionMethod[] }
  | { action: 'unavailable' };

const ENABLED_METHODS: readonly SendinnEnabledSubmissionMethod[] = ['paper', 'digitalnologin'];
const ALL_METHODS: readonly SendinnSubmissionMethod[] = ['digital', 'digitalnologin', 'paper'];

const isSendinnEnabledSubmissionMethod = (value: string): value is SendinnEnabledSubmissionMethod =>
  ENABLED_METHODS.includes(value as SendinnEnabledSubmissionMethod);

const isSendinnSubmissionMethod = (value: string): value is SendinnSubmissionMethod =>
  ALL_METHODS.includes(value as SendinnSubmissionMethod);

const resolveAvailableMethods = (
  subsequentSubmissionTypes: unknown,
  enabledMethods: readonly SendinnEnabledSubmissionMethod[],
): SendinnSubmissionMethod[] => {
  const types: SubmissionType[] = Array.isArray(subsequentSubmissionTypes) ? subsequentSubmissionTypes : [];
  const available: SendinnSubmissionMethod[] = [];
  if (submissionTypesUtils.isDigitalSubmission(types)) {
    available.push('digital');
  }
  if (submissionTypesUtils.isDigitalNoLoginSubmission(types) && enabledMethods.includes('digitalnologin')) {
    available.push('digitalnologin');
  }
  if (submissionTypesUtils.isPaperSubmission(types) && enabledMethods.includes('paper')) {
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
  `${baseUrl}/${encodeURIComponent(formPath)}${search}`;

const sendinnSubmissionMethodUtils = {
  allEnabledMethods: ENABLED_METHODS,
  buildFyllutEttersendingUrl,
  isSendinnEnabledSubmissionMethod,
  isSendinnSubmissionMethod,
  resolveAvailableMethods,
  resolveMethodOutcome,
};

export { sendinnSubmissionMethodUtils };
export type { SendinnMethodOutcome };
