import { type CaptchaChallenge, ResponseError, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import type { Logger } from '../../shared/logger/types';
import type { CaptchaService } from '../captcha';
import type { MetricServiceConfig } from '../metrics';
import {
  NOLOGIN_CAPTCHA_FAILURE_REASON,
  NOLOGIN_CAPTCHA_FAILURE_REASON_TEXT,
  type NologinCaptchaFailureReason,
} from './nologinCaptchaFailure';
import { createNologinCaptchaMetrics } from './nologinCaptchaMetrics';
import type { NologinTokenService } from './nologinTokenService';

interface CreateNologinCaptchaServiceProps {
  captchaService: CaptchaService;
  nologinTokenService: NologinTokenService;
  logger: Logger;
  metrics?: MetricServiceConfig;
}

type NologinCaptchaService = {
  createChallenge: () => CaptchaChallenge;
  createToken: (body: unknown) => string;
};

const hasHoneypotValue = (body: unknown): boolean =>
  typeof body === 'object' && body !== null && Boolean((body as { firstName?: unknown }).firstName);

const createNologinCaptchaService = ({
  captchaService,
  nologinTokenService,
  logger,
  metrics: metricsConfig,
}: CreateNologinCaptchaServiceProps): NologinCaptchaService => {
  const metrics = createNologinCaptchaMetrics(metricsConfig);

  const fail = (reason: NologinCaptchaFailureReason): never => {
    logger.info('Captcha validation failed', { reason: NOLOGIN_CAPTCHA_FAILURE_REASON_TEXT[reason] });
    metrics.failures.increment({ reason });
    throw new ResponseError('BAD_REQUEST', 'Captcha failed', undefined, TEXTS.statiske.uploadFile.uploadFileError);
  };

  const createChallenge = (): CaptchaChallenge => captchaService.createChallenge();

  const createToken = (body: unknown): string => {
    metrics.requests.increment();

    if (hasHoneypotValue(body)) {
      fail(NOLOGIN_CAPTCHA_FAILURE_REASON.HONEYPOT_FILLED);
    }

    const result = captchaService.verifySolution(body);
    if (!result.valid) {
      fail(result.reason);
    }

    return nologinTokenService.generateToken();
  };

  return { createChallenge, createToken };
};

export { createNologinCaptchaService };
export type { CreateNologinCaptchaServiceProps, NologinCaptchaService };
