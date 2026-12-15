import { Textarea } from '@navikt/ds-react';
import { ChangeEvent, FocusEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { useFieldBinding } from '../../context/state/useFieldBinding';
import { isValueChange, toInputFormat, toSubmissionFormat } from '../../formatting/inputFormat';
import { inputId, inputName } from '../../utils/inputId';
import ReadMore from '../read-more/ReadMore';
import styles from '../shared/FieldControl.module.css';
import FormElementBox from '../shared/FormElementBox';
import TranslatedDescription from '../shared/TranslatedDescription';
import TranslatedLabel from '../shared/TranslatedLabel';
import { BaseFieldProps, TextAreaValidation } from '../types';
import { toTextAreaValidation } from './textAreaValidation';

interface TextAreaProps extends BaseFieldProps {
  label: string;
  maxLength?: number;
  autoComplete?: string;
  value?: string;
  onChange?: (value: string) => void;
  error?: ReactNode;
  validation?: TextAreaValidation;
}

const MULTILINE_OPTIONS = { multiline: true } as const;

const TextArea = ({
  statePath,
  label,
  description,
  required = true,
  readOnly,
  maxLength,
  autoComplete = 'off',
  value: controlledValue,
  onChange: controlledOnChange,
  error: controlledError,
  readMore,
  fieldSize,
  marginBottom,
  validation,
}: TextAreaProps) => {
  const controlled = controlledOnChange !== undefined;
  const fieldValidation = toTextAreaValidation({ statePath, label, required, validation });
  const { stateValue, error, setStateValue } = useFieldBinding({
    statePath,
    controlled,
    validation: controlled ? { ...fieldValidation, value: controlledValue } : fieldValidation,
  });
  const isFocusedRef = useRef(false);
  const sourceValue = controlled ? controlledValue : stateValue;
  const syncedDisplayValue = toInputFormat(sourceValue, undefined, MULTILINE_OPTIONS);
  const [displayValue, setDisplayValue] = useState(syncedDisplayValue);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const rawValue = event.target.value;
    setDisplayValue(rawValue);
    const nextStateValue = toSubmissionFormat(rawValue, undefined, MULTILINE_OPTIONS);
    if (controlledOnChange) {
      controlledOnChange(nextStateValue);
    } else {
      setStateValue(nextStateValue);
    }
  };

  const handleBlur = (event: FocusEvent<HTMLTextAreaElement>) => {
    isFocusedRef.current = false;
    const trimmedValue = toInputFormat(event.target.value, undefined, MULTILINE_OPTIONS);
    setDisplayValue(trimmedValue);
    const nextStateValue = toSubmissionFormat(event.target.value, undefined, MULTILINE_OPTIONS);
    if (controlledOnChange) {
      controlledOnChange(trimmedValue);
    } else if (isValueChange(stateValue, nextStateValue)) {
      setStateValue(nextStateValue);
    }
  };

  useEffect(() => {
    if (!isFocusedRef.current) {
      setDisplayValue((previousValue) => (previousValue === syncedDisplayValue ? previousValue : syncedDisplayValue));
    }
  }, [syncedDisplayValue]);

  return (
    <FormElementBox fieldSize={fieldSize} marginBottom={marginBottom}>
      <Textarea
        className={styles.text}
        id={inputId(statePath)}
        name={inputName(statePath)}
        label={<TranslatedLabel required={required} readOnly={readOnly} translationKey={label} />}
        description={description ? <TranslatedDescription translationKey={description} /> : undefined}
        value={displayValue}
        onFocus={() => {
          isFocusedRef.current = true;
        }}
        onChange={handleChange}
        onBlur={handleBlur}
        error={controlledError ?? error}
        readOnly={readOnly}
        maxLength={maxLength}
        autoComplete={autoComplete}
      />
      {readMore && <ReadMore {...readMore} />}
    </FormElementBox>
  );
};

export default TextArea;
export type { TextAreaProps };
