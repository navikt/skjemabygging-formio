/*
 * Tests the page listing out all forms
 */

describe('Skjemaliste', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
    cy.visit('/fyllut');
  });

  // Playwright: packages/fyllut/playwright/e2e/form-navigation/form-navigation.spec.ts | Form navigation > displays form list header on /fyllut
  it('displays list header', () => {
    cy.findByRole('heading', { name: 'Velg et skjema' }).should('exist');
  });
});
