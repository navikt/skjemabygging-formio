import Fieldset from '../../../components/fieldset/Fieldset';
import { FormGroupDefinition } from '../../component-types';
import { InputComponentRegistry } from '../../inputComponentRegistry';
import RenderInputForm from '../../RenderInputForm';
import styles from './InputFormGroup.module.css';

interface InputFormGroupProps {
  component: FormGroupDefinition;
  componentRegistry?: InputComponentRegistry;
}

const InputFormGroup = ({ component, componentRegistry }: InputFormGroupProps) => {
  const { components, legend, label, hideLabel, description, backgroundColor, key } = component;

  if (!components?.length) {
    return null;
  }

  // Older forms lack backgroundColor, so only an explicit false removes the background.
  const contentClassName = [styles.content, backgroundColor !== false ? styles.background : undefined]
    .filter(Boolean)
    .join(' ');

  return (
    <Fieldset
      legend={legend ?? label ?? key}
      description={description}
      hideLegend={hideLabel}
      contentClassName={contentClassName}
    >
      <RenderInputForm components={components} componentRegistry={componentRegistry} />
    </Fieldset>
  );
};

export default InputFormGroup;
