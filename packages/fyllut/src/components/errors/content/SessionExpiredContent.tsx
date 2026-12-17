import { useAppConfig, useLanguages } from '@navikt/skjemadigitalisering-shared-components';
import { SessionExpiredContent as SharedSessionExpiredContent } from '@navikt/skjemadigitalisering-shared-frontend';
import React, { useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

const SessionExpiredContent = () => {
  const { translate } = useLanguages();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const formPath = searchParams.get('form_path');
  const { fyllutBaseURL, logEvent, submissionMethod } = useAppConfig();

  const logRestartAfterSessionExpiredEvent = useCallback(
    async (event: React.MouseEvent) => {
      event.preventDefault();
      await logEvent?.({
        name: 'skjema restartet',
        data: {
          skjemaId: searchParams.get('form_number') as string,
          skjemaPath: formPath as string,
          sessionExpired: true,
          submissionMethod,
        },
      });
      navigate(`/${formPath}`);
    },
    [logEvent, searchParams, formPath, navigate, submissionMethod],
  );

  return (
    <SharedSessionExpiredContent
      translate={translate}
      restartUrl={formPath ? `${fyllutBaseURL}/${formPath}` : undefined}
      onRestart={logRestartAfterSessionExpiredEvent}
    />
  );
};

export default SessionExpiredContent;
