import { useMemo } from 'react';
import Fieldset from '../../../components/fieldset/Fieldset';
import {
  useFormDefinitionForm,
  useFormDefinitionSubmissionMethod,
} from '../../../context/form-definition/FormDefinitionContext';
import { useLanguage } from '../../../context/language/LanguageContext';
import { useSubmissionState } from '../../../context/state/SubmissionStateContext';
import { FormGroupDefinition } from '../../component-types';
import { InputComponentRegistry } from '../../inputComponentRegistry';
import { collectPageValidationFields } from '../../page-validation/collectPageValidationFields';
import RenderInputForm from '../../RenderInputForm';
import {
  collectFormGroupChildFields,
  getFormGroupLegend,
  getFormGroupStatePath,
  toFormGroupValidation,
} from './formGroupValidation';
import styles from './InputFormGroup.module.css';

interface InputFormGroupProps {
  component: FormGroupDefinition;
  componentRegistry?: InputComponentRegistry;
}

const InputFormGroup = ({ component, componentRegistry }: InputFormGroupProps) => {
  const { components, hideLabel, description, backgroundColor, type } = component;
  const form = useFormDefinitionForm();
  const submissionMethod = useFormDefinitionSubmissionMethod();
  const { submission } = useSubmissionState();
  const { currentLanguage } = useLanguage();
  const validation = toFormGroupValidation(component);
  const validatesGroup = validation !== undefined;
  // The group's rule counts answered children, the same way the headless page rebuild does.
  const childFields = useMemo(
    () =>
      validatesGroup
        ? collectFormGroupChildFields(component, (children) =>
            collectPageValidationFields({ components: children, form, submission, submissionMethod, currentLanguage }),
          )
        : undefined,
    [component, currentLanguage, form, submission, submissionMethod, validatesGroup],
  );

  if (!components?.length) {
    return null;
  }

  const contentClassName = [
    styles.content,
    backgroundColor ? styles.background : undefined,
    backgroundColor && type === 'navSkjemagruppe' ? styles.backgroundNavGroup : undefined,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Fieldset
      legend={getFormGroupLegend(component)}
      description={description}
      hideLegend={hideLabel}
      contentClassName={contentClassName}
      statePath={validation ? getFormGroupStatePath(component) : undefined}
      validation={validation}
      childFields={childFields}
    >
      <RenderInputForm components={components} componentRegistry={componentRegistry} />
    </Fieldset>
  );
};

export default InputFormGroup;
