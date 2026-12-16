import {
  CAPTCHA_FAILURE_REASON as CAPTCHA_SERVICE_FAILURE_REASON,
  type CaptchaFailureReason as CaptchaServiceFailureReason,
} from '../captcha';

const NOLOGIN_CAPTCHA_FAILURE_REASON = {
  HONEYPOT_FILLED: 'honeypot_filled',
  ...CAPTCHA_SERVICE_FAILURE_REASON,
} as const;

type NologinCaptchaFailureReason = CaptchaServiceFailureReason | typeof NOLOGIN_CAPTCHA_FAILURE_REASON.HONEYPOT_FILLED;

const NOLOGIN_CAPTCHA_FAILURE_REASON_TEXT: Record<NologinCaptchaFailureReason, string> = {
  [NOLOGIN_CAPTCHA_FAILURE_REASON.HONEYPOT_FILLED]: 'Honeypot was filled in',
  [NOLOGIN_CAPTCHA_FAILURE_REASON.INVALID_CHALLENGE_FIELDS]: 'Missing or invalid challenge fields',
  [NOLOGIN_CAPTCHA_FAILURE_REASON.INVALID_CHALLENGE_SIGNATURE]: 'Invalid challenge signature',
  [NOLOGIN_CAPTCHA_FAILURE_REASON.CHALLENGE_EXPIRED]: 'Challenge has expired',
  [NOLOGIN_CAPTCHA_FAILURE_REASON.INVALID_PROOF_OF_WORK]: 'Invalid proof of work solution',
};

export { NOLOGIN_CAPTCHA_FAILURE_REASON, NOLOGIN_CAPTCHA_FAILURE_REASON_TEXT };
export type { NologinCaptchaFailureReason };
