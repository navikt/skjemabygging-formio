import { expect, type Locator, type Page } from '@test';

const nextStep = (page: Page) => page.getByRole('button', { name: /^(Neste steg|Next step)$/ }).click();
const previousStep = (page: Page) => page.getByRole('button', { name: /^(Forrige steg|Previous step)$/ }).click();
const unitSelect = (page: Page) =>
  page.getByRole('combobox', { name: 'Velg hvilken Nav-enhet som skal motta innsendingen', exact: true });
const unitOptions = (page: Page) => page.getByRole('listbox').getByRole('option');
const chooseUnit = async (unit: Locator, name: string) => {
  await unit.click();
  await unit.page().getByRole('option', { name, exact: true }).click();
};
// The combobox shows a single selection beside the input, so the input value stays empty.
const expectSelectedUnit = async (unit: Locator, name?: string) => {
  await unit.click();
  const selected = unit.page().getByRole('option', { selected: true });
  await (name ? expect(selected).toHaveText([name]) : expect(selected).toHaveCount(0));
  await unit.press('Escape');
};
// The spec server has no English translation for this legend, so the name stays in bokmål.
const attachmentGroup = (page: Page) =>
  page.getByRole('group', { name: 'Velg hvilken dokumentasjon du skal legge ved', exact: true });

export { attachmentGroup, chooseUnit, expectSelectedUnit, nextStep, previousStep, unitOptions, unitSelect };
