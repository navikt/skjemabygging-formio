import { checkbox, textField } from '@mocks/builders/form';

const parentComponents = (id: string) => [
  checkbox({
    label: `Vis tekstfelt ${id}`,
    key: `checkbox${id}`,
  }),
];

const rowChildComponents = (id: string, name: string) => [
  textField({
    label: `Tekstfelt ${id} i ${name}`,
    customConditional: `show = row.checkbox${id}`,
  }),
  checkbox({
    label: `Vis tekstfelt ${id}-1 i ${name}`,
    key: `checkbox${id}${name}`,
  }),
  textField({
    label: `Tekstfelt ${id}-1 i ${name}`,
    customConditional: `show = row.checkbox${id}${name}`,
  }),
];

const simpleChildComponents = (id: string, name: string) => [
  textField({
    label: `Tekstfelt ${id} i ${name}`,
    conditional: { eq: 'true', show: true, when: `checkbox${id}` },
  }),
  checkbox({
    label: `Vis tekstfelt ${id}-1 i ${name}`,
    key: `checkbox${id}${name}`,
  }),
  textField({
    label: `Tekstfelt ${id}-1 i ${name}`,
    conditional: { eq: 'true', show: true, when: `checkbox${id}${name}` },
  }),
  textField({
    label: `Tekstfelt ${id}-1 i ${name}, med nivå`,
    conditional: { eq: 'true', show: true, when: `${name}.checkbox${id}${name}` },
  }),
];

export { parentComponents, rowChildComponents, simpleChildComponents };
