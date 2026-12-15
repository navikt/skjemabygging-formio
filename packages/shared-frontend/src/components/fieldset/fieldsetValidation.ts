import { validatorUtils } from '@navikt/skjemadigitalisering-shared-domain';
import { ValidationField } from '../../context/validation/validationTypes';
import { toValidationFields } from '../shared/fieldValidation';
import { FieldsetValidation } from '../types';

interface FieldsetValidationInput {
  statePath: string;
  legend: string;
  validation?: FieldsetValidation;
  childFields: ValidationField[][];
}

const isAnswered = ({ value }: ValidationField) => value !== false && !validatorUtils.isEmpty(value);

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
