import type { Page } from '@test';

// The document language is an attribute on <html>, which has no role or label to find it by.
const documentRoot = (page: Page) => page.locator('html');

// A file input has no role, and Aksel hides it behind its upload button.
const fileInputs = (page: Page) => page.locator('input[type="file"]');

export { documentRoot, fileInputs };
