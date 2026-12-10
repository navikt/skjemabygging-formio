import { NavUnitLookupFeedback } from '../../../components/nav-unit-select/NavUnitLookupFeedback';
import NavUnitSelect from '../../../components/nav-unit-select/NavUnitSelect';
import { useNavUnits } from '../../../components/nav-unit-select/useNavUnits';
import FormElementBox from '../../../components/shared/FormElementBox';
import { NavUnitSelectDefinition } from '../../component-types';
import {
  InputComponentProps,
  isRequired,
  resolveFieldSize,
  resolveReadMore,
  resolveSubmissionPath,
} from '../../inputComponentUtils';

const InputNavUnitSelect = ({ component, submissionPath }: InputComponentProps<NavUnitSelectDefinition>) => {
  const { availableUnits, error, loading, retry } = useNavUnits({ unitTypes: component.unitTypes });
  return (
    <FormElementBox>
      <NavUnitSelect
        statePath={resolveSubmissionPath(component, submissionPath)}
        units={availableUnits ?? []}
        label={component.label}
        description={component.description}
        required={isRequired(component)}
        readOnly={component.readOnly}
        readMore={resolveReadMore(component)}
        fieldSize={resolveFieldSize(component)}
        marginBottom={error ? 'space-16' : 'space-0'}
        selectType="combobox"
        loading={loading && !error}
      />
      {error && <NavUnitLookupFeedback retry={retry} loading={loading} />}
    </FormElementBox>
  );
};

export default InputNavUnitSelect;
