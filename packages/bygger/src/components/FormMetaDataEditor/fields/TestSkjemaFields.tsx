import { Button, Checkbox, HStack, VStack } from '@navikt/ds-react';
import { Form } from '@navikt/skjemadigitalisering-shared-domain';
import { UpdateFormFunction } from '../utils/utils';

import { FilesIcon } from '@navikt/aksel-icons';
import { makeStyles, useAppConfig } from '@navikt/skjemadigitalisering-shared-components';
import copy from '../../../utils/copy';
import { RevisionViewer } from '../RevisionViewer';

export interface TestSkjemaFieldsProps {
  onChange: UpdateFormFunction;
  form: Form;
}

const useStyles = makeStyles({
  row: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  copyLink: {
    alignSelf: 'center',
  },
});

const TestSkjemaFields = ({ onChange, form }: TestSkjemaFieldsProps) => {
  const isTestForm = form.properties.isTestForm;
  const isLockedForm = !!form.lock;
  const path = form.path;

  const styles = useStyles();
  const { config } = useAppConfig();

  const formUrl = config?.isProdGcp
    ? `${config.skjemadelingslenkeUrl}/test/login?formPath=${path}`
    : `${config?.skjemadelingslenkeUrl}/${path}`;

  return (
    <HStack justify={'space-between'} align={'start'} paddingBlock={'space-0 space-16'}>
      <Checkbox
        id="teststatus"
        checked={!!isTestForm}
        onChange={(event) =>
          onChange({ ...form, properties: { ...form.properties, isTestForm: event.target.checked } })
        }
        readOnly={isLockedForm}
      >
        Dette er et testskjema
      </Checkbox>
      <VStack gap={'space-8'} paddingBlock={'space-12'}>
        <span className={styles.copyLink}>
          Skjemadelingslenke
          <Button
            onClick={() => copy(formUrl)}
            icon={<FilesIcon aria-hidden />}
            title="Kopier skjemadelingslenke"
            variant="tertiary"
            size="xsmall"
          />
        </span>
        {form.createdAt && <RevisionViewer formPath={form.path} />}
      </VStack>
    </HStack>
  );
};

export default TestSkjemaFields;
