import type { CaptchaChallenge } from '@navikt/skjemadigitalisering-shared-domain';
import { solvePow } from './powWorker';
import type { IntegrationHttp, SessionService } from './RuntimeServices';

interface CreateSessionServiceProps {
  http: Pick<IntegrationHttp, 'get' | 'post' | 'isAuthenticationError'>;
  backendBaseUrl: string;
}

const createSessionService = ({ http, backendBaseUrl }: CreateSessionServiceProps): SessionService => ({
  createNoLoginToken: async ({ honeypot } = {}) => {
    const challenge = await http.get<CaptchaChallenge>(`${backendBaseUrl}/api/captcha/challenge`);
    const solution = await solvePow(challenge.nonce, challenge.difficulty);
    const response = await http.post<{ access_token?: string }>(`${backendBaseUrl}/api/captcha`, {
      firstName: honeypot ?? '',
      ...challenge,
      solution,
    });
    return response.access_token;
  },
  isAuthenticationError: (error) => http.isAuthenticationError(error),
});

export { createSessionService };
export type { CreateSessionServiceProps };
