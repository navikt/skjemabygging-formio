describe('Panel', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/panel/oversiktsside?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/panel/panel.spec.ts | Panel > display > renders panel title as a heading and allows interacting with child components
    it('should render panel title as heading', () => {
      cy.findByRole('heading', { level: 2, name: 'Oversiktsside' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/panel/panel.spec.ts | Panel > display > renders panel title as a heading and allows interacting with child components
    it('child component should be interactable', () => {
      cy.findByRole('textbox', { name: 'Tekstfelt' }).type('Test verdi');
      cy.findByRole('textbox', { name: 'Tekstfelt' }).should('have.value', 'Test verdi');
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/panel/oversiktsside?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/panel/panel.spec.ts | Panel > translation > translates panel title and child labels
    it('should translate panel title', () => {
      cy.findByRole('heading', { level: 2, name: 'Oversiktsside (en)' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/panel/panel.spec.ts | Panel > translation > translates panel title and child labels
    it('should translate child component labels', () => {
      cy.findByRole('textbox', { name: 'Tekstfelt (en)' }).should('exist');
    });
  });
});
