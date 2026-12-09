import { BodyShort, Button, HStack, Loader } from '@navikt/ds-react';
import { TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { useLanguage } from '../../context/language/LanguageContext';
import Alert from '../alert/Alert';
import styles from './NavUnitLookupFeedback.module.css';

interface Props {
  retry: () => void;
  loading?: boolean;
  error?: boolean;
}

const NavUnitLookupFeedback = ({ retry, loading, error }: Props) => {
  const { translate } = useLanguage();
  const loadingText = translate(TEXTS.statiske.navUnit.loading);

  // The live region stays mounted so screen readers announce the content that replaces it.
  return (
    <div role="status" className={styles.feedback}>
      {error ? (
        <Alert variant="error" marginBottom="space-0">
          <p>{translate(TEXTS.statiske.navUnit.fetchError)}</p>
          <Button type="button" variant="secondary" onClick={retry} loading={loading}>
            {translate(TEXTS.statiske.navUnit.retry)}
          </Button>
        </Alert>
      ) : (
        loading && (
          <HStack gap="space-8" align="center">
            <Loader size="xsmall" title={loadingText} aria-hidden />
            <BodyShort>{loadingText}</BodyShort>
          </HStack>
        )
      )}
    </div>
  );
};

export { NavUnitLookupFeedback };
