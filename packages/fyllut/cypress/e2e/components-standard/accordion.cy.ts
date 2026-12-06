describe('Accordion', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/accordion/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/accordion/accordion.spec.ts | Accordion > Display > opens default-open items, expands closed items on click, and renders formatted content and links
    it('should show accordion item titles', () => {
      cy.findAllByRole('button', { name: 'Åpen seksjon' }).should('exist');
      cy.findAllByRole('button', { name: 'Lukket seksjon' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/accordion/accordion.spec.ts | Accordion > Display > opens default-open items, expands closed items on click, and renders formatted content and links
    it('should have content visible when defaultOpen is true', () => {
      cy.findByText('Innhold i åpen seksjon').should('be.visible');
    });

    // Playwright: packages/fyllut/playwright/e2e/accordion/accordion.spec.ts | Accordion > Display > opens default-open items, expands closed items on click, and renders formatted content and links
    it('should expand content on click', () => {
      cy.findAllByRole('button', { name: 'Lukket seksjon' }).click();
      cy.findByText('Innhold i lukket seksjon').should('be.visible');
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/accordion/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/accordion/accordion.spec.ts | Accordion > Translation > translates section titles and content
    it('should have english titles', () => {
      cy.findAllByRole('button', { name: 'Åpen seksjon (en)' }).should('exist');
      cy.findAllByRole('button', { name: 'Lukket seksjon (en)' }).should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/accordion/accordion.spec.ts | Accordion > Translation > translates section titles and content
    it('should have english content when expanded', () => {
      cy.findByText('Innhold i åpen seksjon (en)').should('be.visible');
    });
  });
});
