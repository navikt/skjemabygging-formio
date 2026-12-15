import { SendinnSubmissionMethod, SubmissionType, SubsequentSubmissionMethod } from '../../models';
import { submissionTypesUtils } from '../submission';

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

const getRequestedMethod = (
  subParams: readonly string[],
  availableMethods: readonly SubsequentSubmissionMethod[],
): SubsequentSubmissionMethod | undefined => {
  const requested = subParams.length === 1 ? subParams[0] : undefined;
  return requested && isSubsequentSubmissionMethod(requested) && availableMethods.includes(requested)
    ? requested
    : undefined;
};

const getDefaultMethod = (
  availableMethods: readonly SubsequentSubmissionMethod[],
): SubsequentSubmissionMethod | undefined => (availableMethods.length === 1 ? availableMethods[0] : undefined);

const buildFyllutEttersendingUrl = (baseUrl: string, formPath: string, search: string): string =>
  `${baseUrl}/${encodeURIComponent(formPath)}${search}`;

const sendinnSubmissionMethodUtils = {
  allSendinnMethods: SENDINN_METHODS,
  buildFyllutEttersendingUrl,
  getDefaultMethod,
  getRequestedMethod,
  isSendinnSubmissionMethod,
  isSubsequentSubmissionMethod,
  resolveAvailableMethods,
};

export { sendinnSubmissionMethodUtils };
