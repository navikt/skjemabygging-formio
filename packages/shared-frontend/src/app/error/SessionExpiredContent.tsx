import { BodyShort, Heading, Link } from '@navikt/ds-react';
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { MouseEvent } from 'react';
import { ErrorContentProps, ErrorHeadingProps } from './types';

interface Props extends Omit<ErrorContentProps, 'locale'>, ErrorHeadingProps {
  restartUrl?: string;
  onRestart?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const SessionExpiredContent = ({ translate, headingRef, restartUrl, onRestart }: Props) => (
  <div>
    <Heading ref={headingRef} tabIndex={headingRef ? -1 : undefined} size="large" spacing>
      {translate(TEXTS.statiske.error.sessionExpired.title)}
    </Heading>
    <BodyShort spacing>{translate(TEXTS.statiske.error.sessionExpired.message)}</BodyShort>
    <BodyShort spacing>{translate(TEXTS.statiske.error.sessionExpired.additionalMessage)}</BodyShort>
    {restartUrl && (
      <Link href={restartUrl} onClick={onRestart}>
        {translate(TEXTS.statiske.error.sessionExpired.buttonText)}
      </Link>
    )}
  </div>
);

export { SessionExpiredContent };
