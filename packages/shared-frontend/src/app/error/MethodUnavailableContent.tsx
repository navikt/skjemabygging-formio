import { BodyShort, Heading } from '@navikt/ds-react';
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { ErrorContentProps, ErrorHeadingProps } from './types';

const MethodUnavailableContent = ({ translate, headingRef }: Omit<ErrorContentProps, 'locale'> & ErrorHeadingProps) => (
  <div>
    <Heading ref={headingRef} tabIndex={headingRef ? -1 : undefined} level="1" size="large" spacing>
      {translate(TEXTS.statiske.sendinn.submissionMethod.unavailableTitle)}
    </Heading>
    <BodyShort>{translate(TEXTS.statiske.sendinn.submissionMethod.unavailableMessage)}</BodyShort>
  </div>
);

export { MethodUnavailableContent };
