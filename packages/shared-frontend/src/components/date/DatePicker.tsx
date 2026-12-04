import { DatePicker as AkselDatePicker, useDatepicker } from '@navikt/ds-react';
import { dateUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { ChangeEvent, useEffect } from 'react';
import { useLanguage } from '../../context/language/LanguageContext';
import { useFieldBinding } from '../../context/state/useFieldBinding';
import { inputId, inputName } from '../../utils/inputId';
import ReadMore from '../read-more/ReadMore';
import styles from '../shared/FieldControl.module.css';
import FormElementBox from '../shared/FormElementBox';
import TranslatedDescription from '../shared/TranslatedDescription';
import TranslatedLabel from '../shared/TranslatedLabel';
import { BaseFieldProps, DatePickerValidation } from '../types';
import { disableAddressAutofill } from './dateAutofill';
import { getAkselLocale, toDatePickerInputValue, toSelectedDate } from './dateFieldUtils';
import { toDatePickerValidation } from './dateValidation';

interface DatePickerProps extends BaseFieldProps {
  label: string;
  fromDate?: string;
  toDate?: string;
  validation?: DatePickerValidation;
}

const DatePicker = ({
  statePath,
  label,
  description,
  required,
  readOnly,
  fromDate,
  toDate,
  readMore,
  fieldSize,
  marginBottom,
  validation,
}: DatePickerProps) => {
  const { currentLanguage } = useLanguage();
  const { stateValue, error, setStateValue } = useFieldBinding({
    statePath,
    validation: toDatePickerValidation({ statePath, label, required, validation, fromDate, toDate }),
  });
  const displayValue = toDatePickerInputValue(stateValue);

  const { datepickerProps, inputProps, setSelected, reset } = useDatepicker({
    locale: getAkselLocale(currentLanguage),
    inputFormat: dateUtils.inputFormat,
    required,
    defaultSelected: toSelectedDate(stateValue),
    defaultMonth: dateUtils.getDefaultDateFromRange(fromDate, toDate),
    fromDate: fromDate ? dateUtils.toJSDate(fromDate) : undefined,
    toDate: toDate ? dateUtils.toJSDate(toDate) : undefined,
    allowTwoDigitYear: false,
    onDateChange: (date) => {
      setStateValue(
        date
          ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
          : '',
      );
    },
  });

  useEffect(() => {
    if (inputProps.value !== displayValue) {
      if (typeof stateValue === 'string' && stateValue !== '' && dateUtils.isValid(stateValue, 'submission')) {
        setSelected(dateUtils.toJSDate(stateValue));
      } else if (stateValue === '') {
        reset();
      }
    }
  }, [displayValue, inputProps.value, reset, setSelected, stateValue]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    inputProps.onChange?.(event);
    const nextValue = event.target.value;
    setStateValue(dateUtils.isValid(nextValue, 'input') ? dateUtils.toSubmissionDate(nextValue) : nextValue);
  };

  return (
    <FormElementBox fieldSize={fieldSize} marginBottom={marginBottom}>
      <AkselDatePicker
        {...datepickerProps}
        dropdownCaption={!!(fromDate && toDate)}
        fixedWeeks
        wrapperClassName={styles.pickerRoot}
      >
        <AkselDatePicker.Input
          {...inputProps}
          ref={disableAddressAutofill}
          className={styles.picker}
          id={inputId(statePath)}
          name={inputName(statePath)}
          label={<TranslatedLabel required={required} readOnly={readOnly} translationKey={label} />}
          description={description ? <TranslatedDescription translationKey={description} /> : undefined}
          error={error}
          readOnly={readOnly}
          value={displayValue}
          onChange={handleChange}
          onBlur={(event) => {
            if (event.target.value === '') {
              setStateValue('');
            } else if (dateUtils.isValid(event.target.value, 'input')) {
              setStateValue(dateUtils.toSubmissionDate(event.target.value));
            }
          }}
        />
      </AkselDatePicker>
      {readMore && <ReadMore {...readMore} />}
    </FormElementBox>
  );
};

export default DatePicker;
export type { DatePickerProps };
