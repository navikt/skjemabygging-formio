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
  const { components, legend, label, hideLabel, description, backgroundColor, type, key } = component;

  if (!components?.length) {
    return null;
  }

  const isNavGroup = type === 'navSkjemagruppe';
  // Older nav groups lack backgroundColor. Like the legacy renderer, only an explicit false removes it.
  const hasBackground = isNavGroup ? backgroundColor !== false : !!backgroundColor;

  const contentClassName = [
    styles.content,
    hasBackground ? styles.background : undefined,
    hasBackground && isNavGroup ? styles.backgroundNavGroup : undefined,
  ]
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
