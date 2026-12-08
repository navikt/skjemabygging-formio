import type { Page } from '@test';

const nextStep = (page: Page) => page.getByRole('button', { name: /^(Neste steg|Next step)$/ }).click();
const previousStep = (page: Page) => page.getByRole('button', { name: /^(Forrige steg|Previous step)$/ }).click();
const unitSelect = (page: Page) =>
  page.getByRole('combobox', { name: 'Velg hvilken Nav-enhet som skal motta innsendingen', exact: true });
// The spec server has no English translation for this legend, so the name stays in bokmål.
const attachmentGroup = (page: Page) =>
  page.getByRole('group', { name: 'Velg hvilken dokumentasjon du skal legge ved', exact: true });

export { attachmentGroup, nextStep, previousStep, unitSelect };
