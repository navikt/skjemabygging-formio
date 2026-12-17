import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useApplication } from '../application/ApplicationContext';
import { useFormDefinitionSubmissionMethod } from '../form-definition/FormDefinitionContext';
import { SessionService } from '../runtime-services/RuntimeServices';
import styles from './NologinTokenContext.module.css';

interface NologinTokenContextType {
  getNologinToken: () => Promise<string | undefined>;
  clearNologinToken: () => void;
  handleSessionExpired: () => void;
  tokenExpiration?: number;
}

const NologinTokenContext = createContext<NologinTokenContextType>({
  getNologinToken: async () => undefined,
  clearNologinToken: () => {},
  handleSessionExpired: () => {},
  tokenExpiration: undefined,
});
NologinTokenContext.displayName = 'NologinTokenContext';

interface Props {
  children: ReactNode;
  sessions: SessionService;
  sessionExpiredPath: string;
  onSessionExpired?: () => void;
}

const getTokenExpiration = (token: string) => {
  const payload = token.split('.')[1];
  if (!payload) {
    return undefined;
  }

  try {
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: number };
    return decoded.exp;
  } catch {
    return undefined;
  }
};

const NologinTokenProvider = ({ children, sessions, sessionExpiredPath, onSessionExpired }: Props) => {
  const { logger } = useApplication();
  const submissionMethod = useFormDefinitionSubmissionMethod();
  const navigate = useNavigate();
  const tokenRef = useRef<string>();
  const [honeypot, setHoneypot] = useState('');
  const [tokenExpiration, setTokenExpiration] = useState<number>();
  const tokenRequestRef = useRef<Promise<string | undefined>>();

  const getNologinToken = useCallback(async () => {
    if (submissionMethod !== 'digitalnologin') {
      return undefined;
    }

    if (tokenRef.current) {
      return tokenRef.current;
    }

    if (tokenRequestRef.current) {
      return tokenRequestRef.current;
    }

    const tokenRequest = (async () => {
      const token = await sessions.createNoLoginToken({ honeypot });
      if (token) {
        // Requests can reuse an earlier callback before React commits the expiration update.
        tokenRef.current = token;
        setTokenExpiration(getTokenExpiration(token));
      }

      return token;
    })();
    tokenRequestRef.current = tokenRequest;

    try {
      return await tokenRequest;
    } finally {
      if (tokenRequestRef.current === tokenRequest) {
        tokenRequestRef.current = undefined;
      }
    }
  }, [honeypot, sessions, submissionMethod]);

  const clearNologinToken = useCallback(() => {
    tokenRef.current = undefined;
    setTokenExpiration(undefined);
  }, []);

  const handleSessionExpired = useCallback(() => {
    logger?.debug?.('Session has expired, redirecting to session expired page');
    onSessionExpired?.();
    clearNologinToken();
    navigate(sessionExpiredPath);
  }, [clearNologinToken, logger, navigate, onSessionExpired, sessionExpiredPath]);

  useEffect(() => {
    if (!tokenExpiration) {
      return;
    }

    const millisecondsUntilExpiration = tokenExpiration * 1000 - Date.now();
    if (millisecondsUntilExpiration <= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleSessionExpired();
      return;
    }

    const timeoutId = window.setTimeout(handleSessionExpired, millisecondsUntilExpiration);
    return () => window.clearTimeout(timeoutId);
  }, [handleSessionExpired, tokenExpiration]);

  const value = useMemo(
    () => ({
      getNologinToken,
      clearNologinToken,
      handleSessionExpired,
      tokenExpiration,
    }),
    [clearNologinToken, getNologinToken, handleSessionExpired, tokenExpiration],
  );

  return (
    <NologinTokenContext.Provider value={value}>
      {submissionMethod === 'digitalnologin' && (
        <input
          type="text"
          name="firstName"
          data-cy="firstName"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden
          className={styles.honeypot}
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      )}
      {children}
    </NologinTokenContext.Provider>
  );
};

const useNologinToken = () => useContext(NologinTokenContext);

export { NologinTokenProvider, useNologinToken };
