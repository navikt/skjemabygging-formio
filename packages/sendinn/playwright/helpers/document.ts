import type { Page } from '@test';

// The document language is an attribute on <html>, which has no role or label to find it by.
const documentRoot = (page: Page) => page.locator('html');

export { documentRoot };
