describe('Alert', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  // Playwright: dropped (visual detail: paragraph margin-top/margin-bottom CSS; variants covered in packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts)
  it('should use the intended variants and align HTML content in the component showcase', () => {
    cy.visit('/fyllut/components/standardfelter?sub=paper');
    cy.defaultWaits();

    [
      { content: 'Alert info', variant: 'info' },
      { content: 'Alert suksess', variant: 'success' },
      { content: 'Alert error', variant: 'error' },
    ].forEach(({ content, variant }) => {
      cy.contains('p', content)
        .should('have.css', 'margin-top', '0px')
        .and('have.css', 'margin-bottom', '0px')
        .closest('.aksel-alert')
        .should('have.class', `aksel-alert--${variant}`);
    });
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/alert/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
    it('should show info alert with correct variant', () => {
      cy.get('.aksel-alert--info').contains('Info melding').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
    it('should show warning alert with correct variant', () => {
      cy.get('.aksel-alert--warning').contains('Advarsel melding').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
    it('should show success alert with correct variant', () => {
      cy.get('.aksel-alert--success').contains('Suksess melding').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
    it('should show error alert with correct variant', () => {
      cy.get('.aksel-alert--error').contains('Feil melding').should('exist');
    });

    // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
    it('should show inline alert', () => {
      cy.contains('Inline melding').should('be.visible');
    });

    // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
    it('should not show content when textDisplay is pdf', () => {
      cy.contains('Kun i PDF').should('not.exist');
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/alert/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Translation > translates alert content
    it('should show translated content', () => {
      cy.get('.aksel-alert--info').contains('Info melding (en)').should('exist');
      cy.get('.aksel-alert--warning').contains('Advarsel melding (en)').should('exist');
      cy.get('.aksel-alert--success').contains('Suksess melding (en)').should('exist');
      cy.get('.aksel-alert--error').contains('Feil melding (en)').should('exist');
    });
  });
});
