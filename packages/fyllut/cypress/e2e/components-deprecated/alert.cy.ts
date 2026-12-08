/*
 * Tests that the alert component (react) renders correctly
 * Also tests that exisiting alerts in older form definitions renders correctly
 */

describe('Alert', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
    cy.visit('/fyllut/testingalert/page1?sub=paper');
    cy.defaultWaits();
  });

  // New alerts (using react)
  // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
  it('should show default info with content', () => {
    cy.get('.aksel-alert').contains('New alert 1');
  });

  // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
  it('should show success variant with content', () => {
    cy.get('.aksel-alert--success').contains('New alert 2');
  });

  // Playwright: dropped (legacy Formio artifact: InputAlert never renders a label element)
  it('should not show any labels', () => {
    cy.get('.aksel-alert').should('not.have.descendants', 'label');
  });

  // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
  it('should display html content - h1 and a link to nav.no', () => {
    cy.get('[data-component-key="alertstripehtml"]').find('h1').should('have.text', 'Tittel');
    cy.get('[data-component-key="alertstripehtml"]').find('a').should('have.attr', 'href', 'https://www.nav.no/');
  });

  // Playwright: packages/fyllut/playwright/e2e/alert/alert.spec.ts | Alert > Display > renders all alert variants, Norwegian variant names, inline alerts, and HTML while hiding PDF-only alerts
  it('should display alert with norwegian alerttype (suksess instead of success)', () => {
    cy.get('[data-component-key="alertstripenorwegian"]').find('.aksel-alert--success').contains('Norwegian alertType');
  });
});
