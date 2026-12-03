import { validatorUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { ValidationField } from '../../context/validation/validationTypes';
import { toValidationFields } from '../shared/fieldValidation';
import { FieldsetValidation } from '../types';

interface FieldsetValidationInput {
  statePath: string;
  legend: string;
  validation?: FieldsetValidation;
  /** The validated fields of each direct child, in order. A hidden child has none. */
  childFields: ValidationField[][];
}

// A field is answered when it would pass `required`.
const isAnswered = ({ value }: ValidationField) => value !== false && !validatorUtils.isEmpty(value);

/**
 * The group's own field: the number of direct children with at least one answered field, checked
 * against `minAnswered`. A group without answerable children has nothing the user can fix, so it
 * gets no field.
 */
const toFieldsetValidationFields = ({
  statePath,
  legend,
  validation,
  childFields,
}: FieldsetValidationInput): ValidationField[] => {
  const answerableChildren = childFields.filter((fields) => fields.length > 0);
  if (!validation?.minAnswered || answerableChildren.length === 0) {
    return [];
  }

  return toValidationFields(statePath, answerableChildren.filter((fields) => fields.some(isAnswered)).length, {
    field: legend,
    rules: { minAnswered: validation.minAnswered },
  });
};

export { toFieldsetValidationFields };
export type { FieldsetValidationInput };
