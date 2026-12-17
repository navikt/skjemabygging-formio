import { BodyLong, Box, Heading, VStack } from '@navikt/ds-react';
import { SubmissionMethod } from '@navikt/skjemadigitalisering-shared-domain';
import styles from './SubmissionMethodNotAllowed.module.css';

interface Props {
  submissionMethod: SubmissionMethod;
}

const getDescription = (submissionMethod: SubmissionMethod) => {
  if (submissionMethod === 'digital') {
    return 'digtalt';
  }
  if (submissionMethod === 'paper') {
    return 'på papir';
  }
  return 'på valgt måte';
};

const SubmissionMethodNotAllowed = ({ submissionMethod }: Props) => {
  const submissionMethodDescription = getDescription(submissionMethod);

  return (
    <Box background="default" padding="space-24" borderRadius="4" className={styles.content}>
      <VStack gap="space-16">
        <Heading level="1" size="large">
          Ugyldig innsendingsvalg
        </Heading>
        <BodyLong>Det er dessverre ikke mulig å sende inn dette skjemaet {submissionMethodDescription}.</BodyLong>
      </VStack>
    </Box>
  );
};

export default SubmissionMethodNotAllowed;
