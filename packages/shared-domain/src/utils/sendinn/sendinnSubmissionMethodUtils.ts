import { SendinnSubmissionMethod, SubmissionType, SubsequentSubmissionMethod } from '../../models';
import { submissionTypesUtils } from '../submission';

type SendinnMethodOutcome =
  | { action: 'start'; method: SendinnSubmissionMethod }
  | { action: 'redirect'; method: 'digital' }
  | { action: 'choose'; methods: SubsequentSubmissionMethod[] }
  | { action: 'unavailable' };

const SENDINN_METHODS: readonly SendinnSubmissionMethod[] = ['paper', 'digitalnologin'];
const SUBSEQUENT_METHODS: readonly SubsequentSubmissionMethod[] = ['digital', 'digitalnologin', 'paper'];

const isSendinnSubmissionMethod = (value: string): value is SendinnSubmissionMethod =>
  SENDINN_METHODS.includes(value as SendinnSubmissionMethod);

const isSubsequentSubmissionMethod = (value: string): value is SubsequentSubmissionMethod =>
  SUBSEQUENT_METHODS.includes(value as SubsequentSubmissionMethod);

const resolveAvailableMethods = (
  subsequentSubmissionTypes: SubmissionType[] | undefined,
  enabledMethods: readonly SendinnSubmissionMethod[],
): SubsequentSubmissionMethod[] => {
  const available: SubsequentSubmissionMethod[] = [];
  if (submissionTypesUtils.isDigitalSubmission(subsequentSubmissionTypes)) {
    available.push('digital');
  }
  if (
    submissionTypesUtils.isDigitalNoLoginSubmission(subsequentSubmissionTypes) &&
    enabledMethods.includes('digitalnologin')
  ) {
    available.push('digitalnologin');
  }
  if (submissionTypesUtils.isPaperSubmission(subsequentSubmissionTypes) && enabledMethods.includes('paper')) {
    available.push('paper');
  }
  return available;
};

const toDirectOutcome = (method: SubsequentSubmissionMethod): SendinnMethodOutcome =>
  method === 'digital' ? { action: 'redirect', method: 'digital' } : { action: 'start', method };

const resolveMethodOutcome = (
  subParams: readonly string[],
  availableMethods: readonly SubsequentSubmissionMethod[],
): SendinnMethodOutcome => {
  if (subParams.length > 1) {
    return { action: 'unavailable' };
  }
  if (subParams.length === 1) {
    const requested = subParams[0];
    if (!isSubsequentSubmissionMethod(requested) || !availableMethods.includes(requested)) {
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
  allSendinnMethods: SENDINN_METHODS,
  buildFyllutEttersendingUrl,
  isSendinnSubmissionMethod,
  isSubsequentSubmissionMethod,
  resolveAvailableMethods,
  resolveMethodOutcome,
};

export { sendinnSubmissionMethodUtils };
export type { SendinnMethodOutcome };
