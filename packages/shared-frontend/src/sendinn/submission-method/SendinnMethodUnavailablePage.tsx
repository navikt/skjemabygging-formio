import { BodyShort, Heading } from '@navikt/ds-react';
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { FrontPageButton } from '../../app/error/actions/FrontPageButton';
import { MyPageLink } from '../../app/error/actions/MyPageLink';
import { ErrorPageLayout } from '../../app/error/ErrorPageLayout';
import { useErrorPageFocus } from '../../app/error/useErrorPageFocus';
import { useLanguage } from '../../context/language/LanguageContext';

const SendinnMethodUnavailablePage = () => {
  const { translate, currentLanguage } = useLanguage();
  const title = translate(TEXTS.statiske.sendinn.submissionMethod.unavailableTitle);
  const headingRef = useErrorPageFocus(title);

  return (
    <ErrorPageLayout>
      <div>
        <Heading ref={headingRef} tabIndex={-1} level="1" size="large" spacing>
          {title}
        </Heading>
        <BodyShort>{translate(TEXTS.statiske.sendinn.submissionMethod.unavailableMessage)}</BodyShort>
      </div>
      <FrontPageButton translate={translate} locale={currentLanguage} />
      <MyPageLink translate={translate} locale={currentLanguage} />
    </ErrorPageLayout>
  );
};

export { SendinnMethodUnavailablePage };
