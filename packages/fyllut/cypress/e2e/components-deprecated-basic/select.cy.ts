describe('Select', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
    cy.mocksRestoreRouteVariants();
  });
  describe('Paper', () => {
    beforeEach(() => {
      cy.visit('/fyllut/selecttest/selectPage?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/select/select.spec.ts | Select > Display > renders legacy select widgets and preserves selections when navigating back
    it('selects values correctly and displays them on the summary page', () => {
      // React select components

      // Preferred select component
      cy.findByRole('combobox', {
        name: 'Nedtrekksmeny',
        description: 'Dette er foretrukket nedtrekkskomponent',
      }).click();
      cy.findByRole('listbox').findAllByRole('option').should('have.length', 3);
      cy.findByRole('combobox', { name: 'Nedtrekksmeny' }).type('App{downarrow}{enter}');
      cy.withinComponent('Nedtrekksmeny', () => {
        cy.assertCombobox('Appelsin');
      });

      //Nedtrekksmeny med standard-verdi
      cy.findByRole('combobox', { name: 'Nedtrekksmeny med standardverdi' }).type('B');
      cy.findByRole('option', { name: 'Blå' }).click();
      cy.withinComponent('Nedtrekksmeny med standardverdi', () => {
        cy.assertCombobox('Blå');
      });

      cy.clickNextStep();

      // Formio select components - ChoiceJS and HTML5

      //Nedtrekksmeny gammel type (ChoiceJS)
      cy.findByRole('combobox', { name: /Nedtrekksmeny gammel type/ }).select('Løve');
      cy.findByRole('combobox', { name: /Nedtrekksmeny gammel type/ }).should('have.value', 'løve');

      // Hvilket land jobber du i? (ChoiceJS)
      cy.findByRole('combobox', { name: /Hvilket land jobber du i/ }).select('Tyskland');
      cy.findByRole('combobox', { name: /Hvilket land jobber du i/ }).should('have.value', 'tyskland');

      // Sfære (HTML5)
      cy.findByRole('combobox', { name: /Sfære/ }).select('-1.00');
      cy.findByRole('combobox', { name: /Sfære/ }).should('have.value', '-1.00');

      cy.clickNextStep();

      // Summary
      cy.get('dl')
        .first()
        .within(() => {
          cy.get('dt').eq(0).should('contain.text', 'Nedtrekksmeny');
          cy.get('dd').eq(0).should('contain.text', 'Appelsin');
          cy.get('dt').eq(1).should('contain.text', 'Nedtrekksmeny med standardverdi');
          cy.get('dd').eq(1).should('contain.text', 'Blå');
        });
      cy.get('dl')
        .eq(1)
        .within(() => {
          cy.get('dt').eq(0).should('contain.text', 'Nedtrekksmeny gammel type');
          cy.get('dd').eq(0).should('contain.text', 'Løve');
          cy.get('dt').eq(1).should('contain.text', 'Hvilket land jobber du i? (ChoiceJS)');
          cy.get('dd').eq(1).should('contain.text', 'Tyskland');
          cy.get('dt').eq(2).should('contain.text', 'Sfære (HTML5)');
          cy.get('dd').eq(2).should('contain.text', '-1,00');
        });

      cy.clickPreviousStep();
      cy.clickPreviousStep();

      // Verify that values are populated when navigating back to the select page
      cy.withinComponent('Nedtrekksmeny', () => {
        cy.assertCombobox('Appelsin');
      });
      cy.withinComponent('Nedtrekksmeny med standardverdi', () => {
        cy.assertCombobox('Blå');
      });
      cy.clickNextStep();
      cy.findByRole('combobox', { name: /Nedtrekksmeny gammel type/ }).should('have.value', 'løve');
      cy.findByRole('combobox', { name: /Hvilket land jobber du i/ }).should('have.value', 'tyskland');
      cy.findByRole('combobox', { name: /Sfære/ }).should('have.value', '-1.00');
    });
  });
});
