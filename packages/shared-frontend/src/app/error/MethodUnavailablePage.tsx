import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { MethodUnavailableContent } from './MethodUnavailableContent';
import { UnavailablePageShell } from './UnavailablePageShell';

const MethodUnavailablePage = () => (
  <UnavailablePageShell
    titleKey={TEXTS.statiske.sendinn.submissionMethod.unavailableTitle}
    renderContent={({ translate, headingRef }) => (
      <MethodUnavailableContent translate={translate} headingRef={headingRef} />
    )}
  />
);

export { MethodUnavailablePage };
