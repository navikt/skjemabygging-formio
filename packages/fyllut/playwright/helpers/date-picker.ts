import type { Page } from '@playwright/test';

// The open button has no accessible link to its input, so find the innermost element that holds both.
const openDatePicker = async (page: Page, label: string) => {
  const openButton = page.getByRole('button', { name: 'Åpne datovelger', exact: true });
  await page
    .locator('div', { has: page.getByLabel(label, { exact: true }) })
    .filter({ has: openButton })
    .last()
    .getByRole('button', { name: 'Åpne datovelger', exact: true })
    .click();
};

export { openDatePicker };
