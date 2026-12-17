import { CheckmarkCircleFillIcon, DownloadIcon } from '@navikt/aksel-icons';
import { BodyShort, Box, Button, HStack, List } from '@navikt/ds-react';
import { dateUtils, ReceiptSummary, TEXTS } from '@navikt/skjemadigitalisering-shared-domain';
import { useLanguage } from '../../context/language/LanguageContext';
import styles from './ReceiptPage.module.css';

interface Props {
  receipt: ReceiptSummary;
  onDownload?: () => void;
}

const ReceiptReceivedDocuments = ({ receipt, onDownload }: Props) => {
  const { translate } = useLanguage();

  return (
    <section>
      <BodyShort size="large">
        <b>
          {translate(TEXTS.statiske.receipt.documentsReceivedHeading, {
            date: dateUtils.toLocaleDate(receipt.receivedDate),
          })}
        </b>
      </BodyShort>
      <Box marginBlock="space-16" asChild>
        <List className={styles.printList}>
          <List.Item icon={<CheckmarkCircleFillIcon className={styles.successIcon} fontSize="1.5rem" aria-hidden />}>
            <HStack gap="space-8" align="center">
              {receipt.title}
              {onDownload && (
                <Button
                  type="button"
                  variant="tertiary"
                  size="small"
                  icon={<DownloadIcon aria-hidden />}
                  onClick={onDownload}
                  className={styles.hideOnPrint}
                >
                  {translate(TEXTS.statiske.receipt.downloadLinkLabel)}
                </Button>
              )}
            </HStack>
          </List.Item>
          {receipt.receivedAttachments.map((attachment, index) => (
            <List.Item
              key={`${attachment.id}-${index}`}
              icon={<CheckmarkCircleFillIcon className={styles.successIcon} fontSize="1.5rem" aria-hidden />}
            >
              {attachment.title}
            </List.Item>
          ))}
        </List>
      </Box>
    </section>
  );
};

export default ReceiptReceivedDocuments;
