import { Fieldset as AkselFieldset } from '@navikt/ds-react';
import { ReactNode } from 'react';
import { useLanguage } from '../../context/language/LanguageContext';
import { useValidationFieldError } from '../../context/validation/ValidationContext';
import ValidationRegistration from '../../context/validation/ValidationRegistration';
import { useOptionalValidationScope } from '../../context/validation/ValidationScopeContext';
import { ValidationField } from '../../context/validation/validationTypes';
import { inputId } from '../../utils/inputId';
import FormElementBox, { Spacing } from '../shared/FormElementBox';
import TranslatedDescription from '../shared/TranslatedDescription';
import { FieldsetValidation } from '../types';
import styles from './Fieldset.module.css';
import { toFieldsetValidationFields } from './fieldsetValidation';

interface FieldsetProps {
  legend: string;
  description?: string;
  hideLegend?: boolean;
  contentClassName?: string;
  inset?: boolean;
  marginBottom?: Spacing;
  children: ReactNode;
  /** Validates the group as a whole. Requires `statePath` and the validated fields of each direct child. */
  statePath?: string;
  validation?: FieldsetValidation;
  childFields?: ValidationField[][];
}

const Fieldset = ({
  legend,
  description,
  hideLegend,
  contentClassName,
  inset = true,
  marginBottom = 'space-40',
  children,
  statePath,
  validation,
  childFields = [],
}: FieldsetProps) => {
  const { translate } = useLanguage();
  const pageKey = useOptionalValidationScope()?.pageKey;
  const [groupField] = statePath ? toFieldsetValidationFields({ statePath, legend, validation, childFields }) : [];
  const error = useValidationFieldError(statePath ?? '', statePath ? pageKey : undefined);

  return (
    <FormElementBox marginBottom={marginBottom}>
      {groupField && (
        <ValidationRegistration
          label={groupField.field}
          statePath={groupField.statePath}
          value={groupField.value}
          rules={groupField.rules}
        />
      )}
      {/* Without a tabindex the error summary focuses the first input, as Aksel recommends for groups. */}
      <AkselFieldset
        id={statePath ? inputId(statePath) : undefined}
        error={error}
        legend={<span className={styles.legend}>{translate(legend)}</span>}
        hideLegend={hideLegend}
        description={!hideLegend && description ? <TranslatedDescription translationKey={description} /> : undefined}
      >
        {hideLegend && description && <TranslatedDescription translationKey={description} />}
        <div
          className={[styles.content, inset ? styles.inset : undefined, contentClassName].filter(Boolean).join(' ')}
          data-cy="fieldset-content"
        >
          {children}
        </div>
      </AkselFieldset>
    </FormElementBox>
  );
};

export default Fieldset;
export type { FieldsetProps };
