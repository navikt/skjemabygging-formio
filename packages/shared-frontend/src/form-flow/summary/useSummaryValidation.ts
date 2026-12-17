import { PanelValidation } from '@navikt/skjemadigitalisering-shared-domain';
import { useMemo } from 'react';
import { useValidationErrorsForPages } from '../../context/validation/ValidationContext';
import { inputId } from '../../utils/inputId';

interface SummaryErrorTarget {
  pageKey: string;
  id: string;
}

const useSummaryValidation = (pageKeys: string[]) => {
  const validationErrors = useValidationErrorsForPages(pageKeys);
  const panelValidationList = useMemo<PanelValidation[]>(
    () =>
      pageKeys.map((pageKey) => ({
        key: pageKey,
        hasValidationErrors: validationErrors.some((validationError) => validationError.pageKey === pageKey),
      })),
    [validationErrors, pageKeys],
  );
  const [firstError] = validationErrors;
  const firstErrorTarget: SummaryErrorTarget | undefined = firstError && {
    pageKey: firstError.pageKey,
    id: inputId(firstError.submissionPath),
  };

  return { hasValidationErrors: validationErrors.length > 0, panelValidationList, firstErrorTarget };
};

export { useSummaryValidation };
export type { SummaryErrorTarget };
