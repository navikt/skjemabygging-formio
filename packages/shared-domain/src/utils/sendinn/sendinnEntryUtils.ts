import { validatorUtils } from '../form/validatorUtils';
import { submissionUtils } from '../submission/submissionUtils';

const BASE_PATH = '/sendinn';
const LOGIN_PATH = `${BASE_PATH}/oauth2/login`;
const NOT_FOUND_PATH = '/404';
const LEGACY_PREFIXES = ['nb', 'nn', 'en', 'ettersending', 'dokumentinnsending'];
const RELEASABLE_JOURNEYS = ['standalone', 'task', 'formWithTask'] as const;

type ReleasableJourney = (typeof RELEASABLE_JOURNEYS)[number];
type LegacyRedirectTarget = 'sendInnFrontend' | 'fyllutEttersending';

type SendinnEntry =
  | { journey: 'standalone' }
  | { journey: 'form'; formPath: string }
  | { journey: 'formWithTask'; formPath: string; submissionId: string }
  | { journey: 'task'; submissionId: string }
  | { journey: 'legacyRedirect'; target: LegacyRedirectTarget; path: string }
  | { journey: 'unavailable' };

const unavailable: SendinnEntry = { journey: 'unavailable' };

const toSendInnFrontend = (path: string): SendinnEntry => ({
  journey: 'legacyRedirect',
  target: 'sendInnFrontend',
  path,
});

const resolveLegacyEntry = (segments: string[]): SendinnEntry | undefined => {
  const submissionId = segments[segments.length - 1];
  if (!submissionId || !validatorUtils.isValidUuid(submissionId)) {
    return undefined;
  }
  if (segments.length === 1 || (segments.length === 2 && LEGACY_PREFIXES.includes(segments[0]))) {
    return toSendInnFrontend(`/${segments.join('/')}`);
  }
  return undefined;
};

const resolveTask = (searchParams: URLSearchParams): SendinnEntry => {
  const submissionId = submissionUtils.getValidSubmissionId(searchParams);
  if (!submissionId) {
    return unavailable;
  }
  return { journey: 'task', submissionId };
};

const resolveForm = (formPath: string, searchParams: URLSearchParams): SendinnEntry => {
  if (!validatorUtils.isValidFormPath(formPath)) {
    return unavailable;
  }

  if (!searchParams.has('innsendingsId')) {
    return { journey: 'form', formPath };
  }

  const submissionId = submissionUtils.getValidSubmissionId(searchParams);
  if (!submissionId) {
    return unavailable;
  }
  return { journey: 'formWithTask', formPath, submissionId };
};

const resolveEntry = (path: string, searchParams: URLSearchParams): SendinnEntry => {
  const segments = path.replace(/\/$/, '').split('/').slice(1);
  const legacyEntry = resolveLegacyEntry(segments);
  if (legacyEntry) {
    return legacyEntry;
  }
  if (segments.length === 2 && segments[1]) {
    const entry = resolveEntry(`/${segments[0]}`, searchParams);
    return entry.journey === 'form' ? entry : unavailable;
  }
  if (segments.length !== 1) {
    return unavailable;
  }

  const [segment] = segments;
  switch (segment) {
    case 'lospost':
      // The standalone journey (løspost) does not use innsendingsId, so the query is ignored.
      return { journey: 'standalone' };
    case 'oppgave':
      return resolveTask(searchParams);
    case '404':
      // The app's own not found page. Without this case, 404 would pass as a form path.
      return unavailable;
    default:
      return resolveForm(segment, searchParams);
  }
};

const isReleasableJourney = (value: string): value is ReleasableJourney =>
  RELEASABLE_JOURNEYS.includes(value as ReleasableJourney);

const redirectUnreleased = (entry: SendinnEntry, releasedJourneys: ReleasableJourney[]): SendinnEntry => {
  if (isReleasableJourney(entry.journey) && releasedJourneys.includes(entry.journey)) {
    return entry;
  }
  switch (entry.journey) {
    case 'standalone':
      return { journey: 'legacyRedirect', target: 'fyllutEttersending', path: '/lospost' };
    case 'task':
    case 'formWithTask':
      return toSendInnFrontend(`/${entry.submissionId}`);
    default:
      return entry;
  }
};

const createNotFoundPath = (searchParams: URLSearchParams): string => {
  const language = searchParams.get('lang');
  if (!language) {
    return NOT_FOUND_PATH;
  }
  return `${NOT_FOUND_PATH}?${new URLSearchParams({ lang: language })}`;
};

const requiresLogin = (entry: SendinnEntry): boolean => entry.journey === 'formWithTask' || entry.journey === 'task';

const isSendinnPath = (path: string) =>
  (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`) || path.startsWith(`${BASE_PATH}?`)) && !path.includes('\\');

/**
 * Wonderwall sign-in URL that returns to the given path. The return path must stay under the sendinn base path,
 * otherwise the user returns to the base path.
 *
 * @param returnPath absolute path including query, for example `/sendinn/oppgave?innsendingsId=...`
 */
const createLoginUrl = (returnPath: string): string =>
  `${LOGIN_PATH}?redirect=${encodeURIComponent(isSendinnPath(returnPath) ? returnPath : BASE_PATH)}`;

const sendinnEntryUtils = {
  basePath: BASE_PATH,
  createLoginUrl,
  createNotFoundPath,
  isReleasableJourney,
  redirectUnreleased,
  releasableJourneys: RELEASABLE_JOURNEYS,
  resolveEntry,
  requiresLogin,
};

export { sendinnEntryUtils };
export type { LegacyRedirectTarget, ReleasableJourney, SendinnEntry };
