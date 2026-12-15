import { onLanguageSelect, setParams } from '@navikt/nav-dekoratoren-moduler';
import { sendinnLanguageUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

const DecoratorLanguageSync = () => {
  const { pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const language = sendinnLanguageUtils.getSelectedLanguage(new URLSearchParams(search));

  useEffect(() => {
    onLanguageSelect(({ locale }) => {
      const searchParams = new URLSearchParams(search);
      searchParams.set('lang', locale);
      navigate({ pathname, search: `?${searchParams}` }, { state });
    });
  }, [navigate, pathname, search, state]);

  useEffect(() => {
    setParams({ language });
  }, [language]);

  return null;
};

export { DecoratorLanguageSync };
