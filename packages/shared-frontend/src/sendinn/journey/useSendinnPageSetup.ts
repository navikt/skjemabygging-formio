import { flattenComponents } from '@navikt/skjemadigitalisering-shared-domain';
import { useMemo } from 'react';
import { useFormDefinitionForm } from '../../context/form-definition/FormDefinitionContext';
import { useSendinnFormTitle } from '../form/useSendinnFormTitle';

const useSendinnPageSetup = () => {
  const form = useFormDefinitionForm();
  const hasAttachments = useMemo(
    () => flattenComponents(form.components).some((component) => component.type === 'attachment'),
    [form],
  );
  const formTitle = useSendinnFormTitle(form);

  return { formTitle, hasAttachments };
};

export { useSendinnPageSetup };
