import type { Page } from '@playwright/test';

// The open button has no accessible link to its input, so find the innermost element that holds both.
const openPicker = async (page: Page, label: string, buttonName: RegExp | string) => {
  const openButton = page.getByRole('button', { name: buttonName, exact: true });
  await page
    .locator('div', { has: page.getByLabel(label, { exact: true }) })
    .filter({ has: openButton })
    .last()
    .getByRole('button', { name: buttonName, exact: true })
    .click();
};

const openDatePicker = async (page: Page, label: string) => {
  await openPicker(page, label, 'Åpne datovelger');
};

const openMonthPicker = async (page: Page, label: string) => {
  await openPicker(page, label, 'Åpne månedsvelger');
};

export { openDatePicker, openMonthPicker };
