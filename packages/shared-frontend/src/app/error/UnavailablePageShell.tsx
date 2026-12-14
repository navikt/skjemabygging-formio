import { TranslateFunction } from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode, Ref } from 'react';
import { useLanguage } from '../../context/language/LanguageContext';
import { FrontPageButton } from './actions/FrontPageButton';
import { MyPageLink } from './actions/MyPageLink';
import { ErrorPageLayout } from './ErrorPageLayout';
import { useErrorPageFocus } from './useErrorPageFocus';

interface ContentRenderProps {
  translate: TranslateFunction;
  headingRef: Ref<HTMLHeadingElement>;
}

interface Props {
  titleKey: string;
  renderContent: (props: ContentRenderProps) => ReactNode;
}

const UnavailablePageShell = ({ titleKey, renderContent }: Props) => {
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

export { UnavailablePageShell };
