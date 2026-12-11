import { TEXTS, TranslateFunction } from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode, Ref } from 'react';
import { useLanguage } from '../../context/language/LanguageContext';
import { FrontPageButton } from './actions/FrontPageButton';
import { MyPageLink } from './actions/MyPageLink';
import { ErrorPageLayout } from './ErrorPageLayout';
import { MethodUnavailableContent } from './MethodUnavailableContent';
import { NotFoundContent } from './NotFoundContent';
import { useErrorPageFocus } from './useErrorPageFocus';

const UnavailablePageShell = ({
  titleKey,
  renderContent,
}: {
  titleKey: string;
  renderContent: (props: { translate: TranslateFunction; headingRef: Ref<HTMLHeadingElement> }) => ReactNode;
}) => {
  const { translate, currentLanguage } = useLanguage();
  const headingRef = useErrorPageFocus(translate(titleKey));

  return (
    <ErrorPageLayout>
      {renderContent({ translate, headingRef })}
      <FrontPageButton translate={translate} locale={currentLanguage} />
      <MyPageLink translate={translate} locale={currentLanguage} />
    </ErrorPageLayout>
  );
};

// Shows the same content for every reason, so it never reveals whether a form or task exists.
const UnavailablePage = () => (
  <UnavailablePageShell
    titleKey={TEXTS.statiske.error.notFoundTitle}
    renderContent={({ translate, headingRef }) => <NotFoundContent translate={translate} headingRef={headingRef} />}
  />
);

const MethodUnavailablePage = () => (
  <UnavailablePageShell
    titleKey={TEXTS.statiske.sendinn.submissionMethod.unavailableTitle}
    renderContent={({ translate, headingRef }) => (
      <MethodUnavailableContent translate={translate} headingRef={headingRef} />
    )}
  />
);

export { MethodUnavailablePage, UnavailablePage };
