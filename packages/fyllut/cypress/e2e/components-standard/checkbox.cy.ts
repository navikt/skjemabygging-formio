describe('Checkbox', () => {
  beforeEach(() => {
    cy.defaultIntercepts();
  });

  describe('Display', () => {
    beforeEach(() => {
      cy.visit('/fyllut/checkbox/visning?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Display > renders checkboxes with descriptions, extended descriptions, and read-only states
    it('should be visible and interactable', () => {
      const label = 'Avkryssingsboks';
      cy.findByRole('checkbox', { name: label }).should('exist');
      cy.findByRole('checkbox', { name: label }).shouldBeVisible();
      cy.findByRole('checkbox', { name: label }).should('be.enabled');
      cy.findByRole('checkbox', { name: label }).should('not.be.checked');
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Display > renders checkboxes with descriptions, extended descriptions, and read-only states
    it('should have description', () => {
      const additionalDescription = 'Dette er utvidet beskrivelse';
      cy.contains('Dette er en beskrivelse').should('exist');
      cy.contains(additionalDescription).should('not.be.visible');
      cy.findByRole('button', { name: 'mer' }).click();
      cy.contains(additionalDescription).shouldBeVisible();
    });
  });

  describe('Validation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/checkbox/validering?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Validation > requires only the required checkbox and moves focus from the error link
    it('should validate with required', () => {
      const label = 'Avkryssingsboks påkrevd';
      cy.clickNextStep();
      cy.findAllByErrorMessageRequired(label).should('have.length', 2);
      cy.clickErrorMessageRequired(label);
      cy.findByRole('checkbox', { name: label }).check();
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Validation > requires only the required checkbox and moves focus from the error link
    it('should not be required', () => {
      const label = 'Avkryssingsboks ikke påkrevd';
      cy.clickNextStep();
      cy.findByRole('checkbox', { name: `${label} (valgfritt)` }).should('exist');
      cy.findAllByErrorMessageRequired(label).should('have.length', 0);
    });
  });

  describe('Form', () => {
    beforeEach(() => {
      cy.visit('/fyllut/checkbox?sub=paper');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Form > shows only checked checkboxes in the summary and downloads the submitted booleans
    it('should test filling out a full form', () => {
      cy.clickIntroPageConfirmation();
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Visning' }).should('exist');
      cy.findByRole('checkbox', { name: 'Avkryssingsboks' }).check();
      cy.findByRole('checkbox', { name: 'Avkryssingsboks med beskrivelse' }).check();
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Validering' }).should('exist');
      cy.findByRole('checkbox', { name: 'Avkryssingsboks påkrevd' }).check();
      cy.clickNextStep();

      cy.findByRole('heading', { name: 'Oppsummering' }).should('exist');
      cy.withinSummaryGroup('Visning', () => {
        cy.get('dt').eq(0).should('contain.text', 'Avkryssingsboks');
        cy.get('dd').eq(0).should('contain.text', 'Ja');
        cy.get('dt').eq(1).should('contain.text', 'Avkryssingsboks med beskrivelse');
        cy.get('dd').eq(1).should('contain.text', 'Ja');
      });
      cy.withinSummaryGroup('Validering', () => {
        cy.get('dt').eq(0).should('contain.text', 'Avkryssingsboks påkrevd');
        cy.get('dd').eq(0).should('contain.text', 'Ja');
      });
      cy.clickDownloadInstructions();

      cy.findByRole('heading', { name: 'Skjemaet er ikke sendt ennå' }).should('exist');
    });
  });

  describe('Translation', () => {
    beforeEach(() => {
      cy.visit('/fyllut/checkbox/visning?sub=paper&lang=en');
      cy.defaultWaits();
    });

    // Playwright: packages/fyllut/playwright/e2e/checkbox/checkbox.spec.ts | Checkbox > Translation > translates label, description, and extended description
    it('should have english label and descriptions', () => {
      cy.findByRole('checkbox', { name: 'Avkryssingsboks med beskrivelse (en)' })
        .closest('[data-form-component]')
        .within(() => {
          cy.contains('Dette er en beskrivelse (en)').should('exist');
          cy.findByRole('button', { name: 'mer (en)' }).click();
          cy.contains('Dette er utvidet beskrivelse (en)').shouldBeVisible();
        });
    });
  });
});
