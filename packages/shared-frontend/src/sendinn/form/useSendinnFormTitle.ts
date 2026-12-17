import { Form, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { useEffect } from 'react';
import { useLanguage } from '../../context/language/LanguageContext';

const useSendinnFormTitle = (form: Pick<Form, 'title'>) => {
  const { translate } = useLanguage();
  const formTitle = translate(TEXTS.statiske.sendinn.journey.formTitle, { title: translate(form.title) });

  useEffect(() => {
    document.title = formTitle;
  }, [formTitle]);

  return formTitle;
};

export { useSendinnFormTitle };
