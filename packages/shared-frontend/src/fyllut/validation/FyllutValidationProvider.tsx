import { Form, Submission } from '@navikt/skjemadigitalisering-shared-domain';
import { ReactNode } from 'react';
import FormValidationProvider from '../../form-components/page-validation/FormValidationProvider';
import { resolvePersonalIdPageFields } from '../../form-components/page-validation/personalIdPageValidation';
import { INTRO_KEY } from '../form-flow/constants';
import { toSelfDeclarationValidationFields } from '../intro-page/selfDeclarationValidation';

const resolveSpecialPageFields = (pageKey: string, submission: Submission | undefined, form: Form) => {
  if (pageKey === INTRO_KEY) return toSelfDeclarationValidationFields(form, submission);
  return resolvePersonalIdPageFields(pageKey, submission);
};

const FyllutValidationProvider = ({
  children,
  initialPagesWithErrors,
}: {
  children: ReactNode;
  initialPagesWithErrors?: string[];
}) => (
  <FormValidationProvider
    initialPagesWithErrors={initialPagesWithErrors}
    resolveSpecialPageFields={resolveSpecialPageFields}
  >
    {children}
  </FormValidationProvider>
);

export default FyllutValidationProvider;
