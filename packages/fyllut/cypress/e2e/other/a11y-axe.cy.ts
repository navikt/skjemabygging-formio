/*
 * Tests that accessibility is working as expected for various components using the axe library
 */

const checkA11yWhenStable = () => {
  cy.document().should((document) => {
    const runningAnimations = document.getAnimations().filter((animation) => animation.playState === 'running');
    expect(runningAnimations).to.have.length(0);
  });
  cy.checkA11y();
};

describe('Axe: Accessibility testing', () => {
  describe('Test on the intro page', () => {
    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the intro page
    it('Static intro page', () => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/cypressaxe');
      cy.defaultWaits();
      cy.contains('Axe testing i Cypress').should('exist');
      cy.injectAxe();
      checkA11yWhenStable();
    });
  });

  describe('Simple test for all tabs in one run', () => {
    before(() => {
      cy.defaultIntercepts();
      cy.visit('/fyllut/cypressaxe');
      cy.defaultWaits();
      cy.clickStart();
      cy.injectAxe();
    });

    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the step Person with the step list open
    it('Person', () => {
      cy.findByRole('heading', { name: 'Person' }).should('exist');
      checkA11yWhenStable();
    });

    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the step Penger og konto with the step list open
    it('Penger og konto', () => {
      cy.clickShowAllSteps();
      cy.findByRole('link', { name: 'Penger og konto' }).click();
      cy.findByRole('heading', { name: 'Penger og konto' }).should('exist');
      checkA11yWhenStable();
    });

    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the step Bedrift / organisasjon with the step list open
    it('Bedrift / organisasjon', () => {
      cy.contains('Bedrift / organisasjon').click();
      cy.findByRole('heading', { name: 'Bedrift / organisasjon' }).should('exist');
      checkA11yWhenStable();
    });

    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the step Dato og tid with the step list open
    it('Dato og tid', () => {
      cy.contains('Dato og tid').click();
      cy.findByRole('heading', { name: 'Dato og tid' }).should('exist');
      checkA11yWhenStable();
    });

    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the step Standard felter with the step list open
    it('Standard felter', () => {
      cy.contains('Standard felter').click();
      cy.findByRole('heading', { name: 'Standard felter' }).should('exist');
      checkA11yWhenStable();
    });

    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the step Layout with the step list open
    it('Layout', () => {
      cy.contains('Layout').click();
      cy.findByRole('heading', { name: 'Layout' }).should('exist');
      checkA11yWhenStable();
    });

    // Playwright: packages/fyllut/playwright/e2e/accessibility/axe/axe.spec.ts | Accessibility > has no violations on the step Data with the step list open
    it('Data', () => {
      cy.contains('Data').click();
      cy.findByRole('heading', { name: 'Data' }).should('exist');
      checkA11yWhenStable();
    });
  });
});
