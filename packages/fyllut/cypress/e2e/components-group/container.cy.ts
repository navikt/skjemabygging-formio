describe('Container', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/container/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > display > renders child components, respects hideLabel, and allows interaction
    it('should render child components', () => {
      cy.findByRole('textbox', { name: 'Tekstfelt i beholder' }).should('exist');
      cy.findByRole('textbox', { name: 'Tekstfelt i beholder med skjult overskrift' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > display > renders child components, respects hideLabel, and allows interaction
    it('should show label when hideLabel is false', () => {
      cy.contains('Beholder med synlig overskrift').should('be.visible');
    });

    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > display > renders child components, respects hideLabel, and allows interaction
    it('should hide label when hideLabel is true', () => {
      // The label is not rendered when hideLabel is true
      cy.get('[data-component-key="beholderSkjult"]').within(() => {
        cy.contains('Beholder med skjult overskrift').should('not.exist');
      });
    });

    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > display > renders child components, respects hideLabel, and allows interaction
    it('child components should be interactable', () => {
      cy.findByRole('textbox', { name: 'Tekstfelt i beholder' }).type('Test verdi');
      cy.findByRole('textbox', { name: 'Tekstfelt i beholder' }).should('have.value', 'Test verdi');
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/container/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > translation > translates container label and child labels
    it('should translate container label', () => {
      cy.contains('Beholder med synlig overskrift (en)').should('be.visible');
    });

    // Playwright: packages/fyllut/playwright/e2e/container/container.spec.ts | Container > translation > translates container label and child labels
    it('should translate child component labels', () => {
      cy.findByRole('textbox', { name: 'Tekstfelt i beholder (en)' }).should('exist');
    });
  });
});
