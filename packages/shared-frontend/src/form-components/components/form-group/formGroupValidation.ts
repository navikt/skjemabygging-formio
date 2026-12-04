import { toFieldsetValidationFields } from '../../../components/fieldset/fieldsetValidation';
import { FieldsetValidation } from '../../../components/types';
import { toComponentDefinitions } from '../../../context/form-definition/formDefinitionUtils';
import { ValidationField } from '../../../context/validation/validationTypes';
import { ComponentDefinition, FormGroupDefinition } from '../../component-types';
import { ValidationFieldsBuilder } from '../../page-validation/validationFieldsTypes';

const getFormGroupLegend = ({ legend, label, key }: FormGroupDefinition) => legend ?? label ?? key;

// A group stores no value, so its own field gets a path next to the values of its children.
const getFormGroupStatePath = ({ baseSubmissionPath, key }: FormGroupDefinition) =>
  [baseSubmissionPath, key].filter(Boolean).join('.');

const toFormGroupValidation = ({ validate }: FormGroupDefinition): FieldsetValidation | undefined =>
  typeof validate?.minAnswered === 'number' && validate.minAnswered > 0
    ? { minAnswered: { count: validate.minAnswered, message: validate.minAnsweredMessage || undefined } }
    : undefined;

const collectFormGroupChildFields = (
  component: FormGroupDefinition,
  collect: (components: ComponentDefinition[]) => ValidationField[],
): ValidationField[][] => toComponentDefinitions(component.components ?? []).map((child) => collect([child]));

const formGroupValidationFields: ValidationFieldsBuilder<FormGroupDefinition> = ({ component, collectChildren }) => {
  const childFields = collectFormGroupChildFields(component, collectChildren);

  return [
    ...childFields.flat(),
    ...toFieldsetValidationFields({
      statePath: getFormGroupStatePath(component),
      legend: getFormGroupLegend(component),
      validation: toFormGroupValidation(component),
      childFields,
    }),
  ];
};

export {
  collectFormGroupChildFields,
  formGroupValidationFields,
  getFormGroupLegend,
  getFormGroupStatePath,
  toFormGroupValidation,
};
