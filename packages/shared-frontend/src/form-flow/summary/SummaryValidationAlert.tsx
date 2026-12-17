import { Heading } from '@navikt/ds-react';
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import Alert from '../../components/alert/Alert';
import ValidationExclamationIcon from '../../components/icons/ValidationExclamationIcon';
import { useLanguage } from '../../context/language/LanguageContext';
import { FormPrevButton } from '../layout/FormPrevButton';
import styles from './SummaryValidationAlert.module.css';

interface Props {
  onEditAnswers: () => void;
}

const SummaryValidationAlert = ({ onEditAnswers }: Props) => {
  const { translate } = useLanguage();

  return (
    <>
      <Alert variant="warning">
        <Heading spacing size="small" level="3">
          {translate(TEXTS.statiske.summaryPage.validationTitle)}
        </Heading>
        {translate(TEXTS.statiske.summaryPage.validationMessage)}
        <ValidationExclamationIcon title={translate(TEXTS.statiske.summaryPage.validationIcon)} />.
      </Alert>
      <div className={styles.continueEditing}>
        <FormPrevButton
          variant="primary"
          label={translate(TEXTS.grensesnitt.summaryPage.editAnswers)}
          onClick={onEditAnswers}
        />
      </div>
    </>
  );
};

export { SummaryValidationAlert };
