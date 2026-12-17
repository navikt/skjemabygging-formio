import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { NotFoundContent } from './NotFoundContent';
import { UnavailablePageShell } from './UnavailablePageShell';

// Shows the same content for every reason, so it never reveals whether a form or task exists.
const UnavailablePage = () => (
  <UnavailablePageShell
    titleKey={TEXTS.statiske.error.notFoundTitle}
    renderContent={({ translate, headingRef }) => <NotFoundContent translate={translate} headingRef={headingRef} />}
  />
);

export { UnavailablePage };
