import { Form, Submission } from '@navikt/skjemadigitalisering-shared-domain';
import { describe, expect, it } from 'vitest';
import {
  enrichComponentsWithBaseSubmissionPath,
  toComponentDefinitions,
} from '../../../context/form-definition/formDefinitionUtils';
import { validateValue } from '../../../validation/validators';
import { ComponentDefinition } from '../../component-types';
import { collectPageValidationFields } from '../../page-validation/collectPageValidationFields';

const group = (validate: ComponentDefinition['validate'], components: ComponentDefinition[]): ComponentDefinition =>
  ({
    type: 'navSkjemagruppe',
    key: 'choices',
    legend: 'Choices',
    input: false,
    validate,
    components,
  }) as ComponentDefinition;

const checkbox = (key: string, hidden = false) =>
  ({ type: 'navCheckbox', key, label: key, input: true, hidden }) as ComponentDefinition;

const address = {
  type: 'container',
  key: 'address',
  label: 'Address',
  input: true,
  tree: true,
  components: [
    { type: 'textfield', key: 'street', label: 'Street', input: true },
    { type: 'textfield', key: 'city', label: 'City', input: true },
  ],
} as ComponentDefinition;

const groupViolation = (component: ComponentDefinition, data: Submission['data']) => {
  const components = toComponentDefinitions(enrichComponentsWithBaseSubmissionPath([component]));
  const field = collectPageValidationFields({
    components,
    form: { components: [component] } as Form,
    submission: { data },
    currentLanguage: 'nb',
  }).find(({ statePath }) => statePath === 'choices');
  return field && validateValue(field.value, field.field, field.rules);
};

describe('form group minAnswered', () => {
  it('counts answered direct children, not their fields', () => {
    const component = group({ minAnswered: 2, minAnsweredMessage: 'Answer two' }, [checkbox('first'), address]);

    expect(groupViolation(component, { first: false, address: { street: 'A', city: 'B' } })).toEqual({
      textKey: 'Answer two',
      params: { field: 'Choices', count: 2 },
    });
    expect(groupViolation(component, { first: true, address: { city: 'B' } })).toBeUndefined();
  });

  it('falls back to the required message for the legend', () => {
    expect(groupViolation(group({ minAnswered: 1 }, [checkbox('first')]), {})).toMatchObject({
      textKey: 'required',
      params: { field: 'Choices' },
    });
  });

  it('adds no group field when no child can be answered', () => {
    const component = group({ minAnswered: 1 }, [checkbox('first', true)]);

    expect(groupViolation(component, {})).toBeUndefined();
  });
});
